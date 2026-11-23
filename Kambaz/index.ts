import type { Express } from "express";

type Course = { _id: string; name: string; description: string; number: string; startDate: string; image: string };
type Module = { _id: string; course: string; name: string };

let courses: Course[] = [
  { _id: "1234", name: "CS1234 React JS", description: "Full Stack software developer", number: "CS1234", startDate: "2026-01-01", image: "/images/reactjs.svg" },
  { _id: "2345", name: "CS2345 Node JS", description: "Server side JavaScript", number: "CS2345", startDate: "2026-01-01", image: "/images/nodejs.svg" },
  { _id: "3456", name: "CS3456 MongoDB", description: "NoSQL Databases", number: "CS3456", startDate: "2026-01-01", image: "/images/mongodb.svg" },
];
let modules: Module[] = [
  { _id: "m1", course: "1234", name: "Week 1, Course Introduction" },
  { _id: "m2", course: "1234", name: "Week 2, HTML and CSS" },
  { _id: "m3", course: "1234", name: "Week 3, JavaScript" },
  { _id: "m4", course: "2345", name: "Week 1, Node Runtime" },
  { _id: "m5", course: "2345", name: "Week 2, Express Routes" },
  { _id: "m6", course: "3456", name: "Week 1, Documents" },
];
const id = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export default function Kambaz(app: Express) {
  app.get("/api/courses", (_req, res) => res.json(courses));
  app.post("/api/courses", (req, res) => {
    const course: Course = { _id: id("course"), name: String(req.body.name ?? "New Course"), description: String(req.body.description ?? ""), number: String(req.body.number ?? ""), startDate: String(req.body.startDate ?? ""), image: String(req.body.image ?? "/images/reactjs.svg") };
    courses = [...courses, course];
    res.status(201).json(course);
  });
  app.put("/api/courses/:courseId", (req, res) => {
    const index = courses.findIndex((course) => course._id === req.params.courseId);
    if (index < 0) return res.status(404).json({ error: "Course not found" });
    courses[index] = { ...courses[index], ...req.body, _id: courses[index]._id };
    return res.json(courses[index]);
  });
  app.delete("/api/courses/:courseId", (req, res) => {
    const courseId = req.params.courseId;
    courses = courses.filter((course) => course._id !== courseId);
    modules = modules.filter((module) => module.course !== courseId);
    res.sendStatus(204);
  });
  app.get("/api/courses/:courseId/modules", (req, res) => res.json(modules.filter((module) => module.course === req.params.courseId)));
  app.post("/api/courses/:courseId/modules", (req, res) => {
    const module: Module = { _id: id("module"), course: req.params.courseId, name: String(req.body.name ?? "New Module") };
    modules = [...modules, module];
    res.status(201).json(module);
  });
  app.put("/api/modules/:moduleId", (req, res) => {
    const index = modules.findIndex((module) => module._id === req.params.moduleId);
    if (index < 0) return res.status(404).json({ error: "Module not found" });
    modules[index] = { ...modules[index], ...req.body, _id: modules[index]._id };
    return res.json(modules[index]);
  });
  app.delete("/api/modules/:moduleId", (req, res) => {
    modules = modules.filter((module) => module._id !== req.params.moduleId);
    res.sendStatus(204);
  });
}
