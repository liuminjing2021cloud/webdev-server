import type { Express } from "express";

const assignment = {
  id: 1,
  title: "NodeJS Assignment",
  description: "Create a NodeJS server with ExpressJS",
  due: "2026-11-29",
  completed: false,
  score: 0,
};

export default function WorkingWithRemoteObjects(app: Express) {
  app.get("/lab5/assignment", (_req, res) => res.json(assignment));
  app.get("/lab5/assignment/title", (_req, res) => res.json(assignment.title));
  app.get("/lab5/assignment/title/:newTitle", (req, res) => {
    assignment.title = req.params.newTitle;
    res.json(assignment);
  });

  const module = { id: 1, name: "NodeJS Module", description: "Express web services" };
  app.get("/lab5/module", (_req, res) => res.json(module));
  app.get("/lab5/module/name", (_req, res) => res.json(module.name));
}
