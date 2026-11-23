import type { Express } from "express";
import PathParameters from "./PathParameters.js";
import QueryParameters from "./QueryParameters.js";
import WorkingWithRemoteArrays from "./WorkingWithRemoteArrays.js";
import WorkingWithRemoteObjects from "./WorkingWithRemoteObjects.js";

export default function Lab5(app: Express) {
  app.get("/lab5/welcome", (_req, res) => {
    res.send("Welcome to Lab 5");
  });
  PathParameters(app);
  QueryParameters(app);
  WorkingWithRemoteObjects(app);
  WorkingWithRemoteArrays(app);
}
