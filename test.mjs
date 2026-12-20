import { MongoMemoryServer } from "mongodb-memory-server-core";
import assert from "node:assert/strict";
import express from "express";
import mongoose from "mongoose";
import routes, { connect } from "./Kambaz/index.js";
const mongo = await MongoMemoryServer.create({ binary: { version: "8.2.6" } });
const app = express();
app.use(express.json());
routes(app);
const server = app.listen(0, "127.0.0.1");
try {
  process.env.DATABASE_CONNECTION_STRING = mongo.getUri();
  await connect(mongo.getUri());
  const base = "http://127.0.0.1:" + server.address().port;
  async function call(path, method = "GET", data, status) {
    const r = await fetch(base + path, {
      method,
      body: JSON.stringify(data),
      headers: { "Content-Type": "application/json" },
    });
    if (status) {
      assert.equal(r.status, status);
      return;
    }
    assert.ok(r.ok, path + " " + r.status);
    return r.json();
  }
  assert.equal((await call("/lab6/status")).mongo, true);
  assert.ok((await call("/api/courses")).length >= 3);
  assert.ok((await call("/api/users")).length >= 2);
  assert.equal((await call("/api/users?role=FACULTY&name=love")).length, 1);
  for (const [list, item, key] of [
    ["/lab6/todos", "/lab6/todos", "title"],
    ["/api/courses", "/api/courses", "name"],
    ["/api/courses/1234/modules", "/api/modules", "name"],
    ["/api/courses/1234/assignments", "/api/assignments", "title"],
  ]) {
    const { _id } = await call(list, "POST", { [key]: "Example" });
    const url = item + "/" + _id;
    await call(url, "PUT", { [key]: "Changed", completed: true });
    await mongoose.disconnect();
    await connect(mongo.getUri());
    assert.equal((await call(list)).find((x) => x._id === _id)[key], "Changed");
    if (key === "name" && item === "/api/modules")
      assert.ok(
        !(await call("/api/courses/2345/modules")).some((x) => x._id === _id),
      );
    if (item === "/lab6/todos")
      assert.equal((await call(list + "?completed=true")).length, 1);
    await call(url, "DELETE");
    assert.ok(!(await call(list)).some((x) => x._id === _id));
    console.log("Passed", list);
  }
  const auth = { username: "demo", password: crypto.randomUUID() };
  const user = await call("/api/users/signup", "POST", auth);
  assert.ok(!user.hash);
  await call("/api/users/signup", "POST", auth, 409);
  assert.equal((await call("/api/users/signin", "POST", auth))._id, user._id);
  await call("/api/users/signin", "POST", { ...auth, password: "wrong" }, 401);
  const path = "/api/users/" + user._id;
  await call(path, "PUT", { firstName: "Grace" });
  assert.equal((await call(path)).firstName, "Grace");
  for (const method of ["POST", "DELETE"]) {
    await call(path + "/courses/1234", method);
    assert.equal(
      (await call("/api/courses/1234/users")).length,
      method === "POST" ? 1 : 0,
    );
  }
  await call(path, "DELETE");
  console.log("Passed accounts and enrollment");
} finally {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
}
