import mongoose, { Schema, model, type Model } from "mongoose";
import type { Express, ErrorRequestHandler } from "express";
import { randomUUID, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { courses, modules } from "./seed.js";

const id = { type: String, default: () => randomUUID() };
const required = { type: String, trim: true, required: true };
const Course = model(
  "Course",
  new Schema({
    _id: id,
    name: required,
    description: String,
    number: String,
    startDate: String,
    endDate: String,
    image: { type: String, default: "/images/reactjs.svg" },
  }),
);
const Module = model(
  "Module",
  new Schema({
    _id: id,
    course: required,
    name: required,
    description: String,
    lessons: Array,
  }),
);
const Assignment = model(
  "Assignment",
  new Schema({
    _id: id,
    course: required,
    title: required,
    description: String,
    points: Number,
    dueDate: String,
    availableFrom: String,
    availableUntil: String,
  }),
);
const Todo = model(
  "Todo",
  new Schema({
    _id: id,
    title: required,
    completed: { type: Boolean, default: false },
    description: String,
  }),
);
const User = model(
  "User",
  new Schema({
    _id: id,
    username: { ...required, unique: true },
    hash: { type: String, select: false },
    firstName: String,
    lastName: String,
    email: String,
    role: { type: String, default: "STUDENT" },
    dob: String,
  }),
);
const enrollment = new Schema({ _id: id, user: required, course: required });
enrollment.index({ user: 1, course: 1 }, { unique: true });
const Enrollment = model("Enrollment", enrollment);

export async function connect(uri: string) {
  await mongoose.connect(uri, { dbName: "webdev_ch6" });
  await Promise.all([User.init(), Enrollment.init()]);
  if (!(await Course.exists({}))) await Course.insertMany(courses);
  if (!(await Module.exists({}))) await Module.insertMany(modules);
  if (!(await User.exists({})))
    await User.insertMany([
      {
        username: "ada",
        firstName: "Ada",
        lastName: "Lovelace",
        role: "FACULTY",
      },
      {
        username: "alan",
        firstName: "Alan",
        lastName: "Turing",
        role: "STUDENT",
      },
    ]);
}
const derive = promisify(scrypt);
async function digest(
  password: string,
  salt = randomBytes(16).toString("hex"),
) {
  const key = (await derive(password, salt, 64)) as Buffer;
  return salt + ":" + key.toString("hex");
}
function fields(body: Record<string, unknown>, keys: string[]) {
  return Object.fromEntries(
    keys
      .filter((k) => ["string", "boolean", "number"].includes(typeof body?.[k]))
      .map((k) => [k, body[k]]),
  );
}
export default function Kambaz(app: Express) {
  app.get("/lab6/status", (_, res) =>
    res.json({
      mongo: mongoose.connection.readyState === 1,
      configured: Boolean(process.env.DATABASE_CONNECTION_STRING),
    }),
  );
  app.use(["/api", "/lab6/todos"], (_req, res, next) => {
    if (mongoose.connection.readyState === 1) return next();
    res.status(503).json({ error: "Database unavailable" });
  });
  function resource(
    path: string,
    collection: Model<any>,
    keys: string[],
    item = path + "/:id",
  ) {
    app.get(path, async (req, res) => {
      const filter: Record<string, unknown> = {};
      if (req.params.cid) filter.course = req.params.cid;
      if (collection === Todo && req.query.completed !== undefined)
        filter.completed = req.query.completed === "true";
      if (collection === User) {
        if (req.query.role) filter.role = String(req.query.role);
        if (req.query.name) {
          const pattern = new RegExp(
            String(req.query.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i",
          );
          filter.$or = [{ firstName: pattern }, { lastName: pattern }];
        }
      }
      res.json(await collection.find(filter));
    });
    app.post(path, async (req, res) => {
      const data = fields(req.body, keys);
      if (req.params.cid) data.course = req.params.cid;
      if (collection === User && typeof req.body.password === "string")
        data.hash = await digest(req.body.password);
      const doc = await collection.create(data);
      res.status(201).json(await collection.findById(doc._id));
    });
    app.get(item, async (req, res) => {
      const doc = await collection.findById(req.params.id);
      res.status(doc ? 200 : 404).json(doc);
    });
    app.put(item, async (req, res) => {
      const doc = await collection.findByIdAndUpdate(
        req.params.id,
        { $set: fields(req.body, keys) },
        { returnDocument: "after", runValidators: true },
      );
      res.status(doc ? 200 : 404).json(doc);
    });
    app.delete(item, async (req, res) => {
      const doc = await collection.findByIdAndDelete(req.params.id);
      if (collection === Course)
        await Promise.all([
          Module.deleteMany({ course: req.params.id }),
          Assignment.deleteMany({ course: req.params.id }),
          Enrollment.deleteMany({ course: req.params.id }),
        ]);
      if (collection === User)
        await Enrollment.deleteMany({ user: req.params.id });
      res.json({ deletedCount: doc ? 1 : 0 });
    });
  }
  resource("/lab6/todos", Todo, ["title", "completed", "description"]);
  resource("/api/courses", Course, [
    "name",
    "number",
    "description",
    "image",
    "startDate",
    "endDate",
  ]);
  resource(
    "/api/courses/:cid/modules",
    Module,
    ["name", "description"],
    "/api/modules/:id",
  );
  resource(
    "/api/courses/:cid/assignments",
    Assignment,
    [
      "title",
      "description",
      "points",
      "dueDate",
      "availableFrom",
      "availableUntil",
    ],
    "/api/assignments/:id",
  );
  const profile = ["username", "firstName", "lastName", "role", "email", "dob"];
  resource("/api/users", User, profile);
  app.post("/api/users/signup", async (req, res) => {
    const { password } = req.body;
    if (typeof password !== "string" || !password) {
      res.sendStatus(400);
      return;
    }
    const user = await User.create({
      ...fields(req.body, profile),
      hash: await digest(password),
    });
    res.status(201).json(await User.findById(user._id));
  });
  app.post("/api/users/signin", async (req, res) => {
    const user = await User.findOne({
      username: String(req.body.username),
    }).select("+hash");
    if (
      !user?.hash ||
      typeof req.body.password !== "string" ||
      !timingSafeEqual(
        Buffer.from(user.hash),
        Buffer.from(await digest(req.body.password, user.hash.split(":")[0])),
      )
    ) {
      res.sendStatus(401);
      return;
    }
    res.json(await User.findById(user._id));
  });
  const enrollmentPath = "/api/users/:uid/courses/:cid";
  app.post(
    enrollmentPath,
    async ({ params: { uid: user, cid: course } }, res) => {
      if (
        !(await User.exists({ _id: user })) ||
        !(await Course.exists({ _id: course }))
      ) {
        res.sendStatus(404);
        return;
      }
      res.json(
        await Enrollment.findOneAndUpdate(
          { user, course },
          { $setOnInsert: { user, course } },
          { upsert: true, returnDocument: "after" },
        ),
      );
    },
  );
  app.delete(enrollmentPath, async (req, res) =>
    res.json(
      await Enrollment.deleteOne({
        user: req.params.uid,
        course: req.params.cid,
      }),
    ),
  );
  app.get("/api/courses/:cid/users", async (req, res) =>
    res.json(
      await User.find({
        _id: {
          $in: await Enrollment.distinct("user", { course: req.params.cid }),
        },
      }),
    ),
  );
  app.get("/api/users/:uid/courses", async (req, res) =>
    res.json(
      await Course.find({
        _id: {
          $in: await Enrollment.distinct("course", { user: req.params.uid }),
        },
      }),
    ),
  );
  const errors: ErrorRequestHandler = (err, req, res, next) => {
    if (err.code === 11000) {
      res.status(409).json({ error: "Already exists" });
      return;
    }
    if (err.name === "ValidationError") {
      res.status(400).json({ error: "Invalid fields" });
      return;
    }
    res.status(500).json({ error: "Database request failed" });
  };
  app.use(errors);
}
