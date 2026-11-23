import type { Express } from "express";

type Todo = { id: number; title: string; completed: boolean };
let todos: Todo[] = [
  { id: 1, title: "Learn Express", completed: true },
  { id: 2, title: "Build Lab 5 routes", completed: false },
  { id: 3, title: "Connect Kambaz", completed: false },
];

export default function WorkingWithRemoteArrays(app: Express) {
  app.get("/lab5/todos", (req, res) => {
    const completed = req.query.completed;
    res.json(completed === undefined ? todos : todos.filter((todo) => todo.completed === (completed === "true")));
  });
  app.get("/lab5/todos/:id", (req, res) => {
    const todo = todos.find((item) => item.id === Number(req.params.id));
    if (!todo) return res.status(404).json({ error: "Todo not found" });
    return res.json(todo);
  });
  app.post("/lab5/todos", (req, res) => {
    const todo: Todo = { id: Math.max(0, ...todos.map((item) => item.id)) + 1, title: String(req.body.title ?? "Untitled"), completed: Boolean(req.body.completed) };
    todos = [...todos, todo];
    res.status(201).json(todo);
  });
  app.put("/lab5/todos/:id", (req, res) => {
    const index = todos.findIndex((item) => item.id === Number(req.params.id));
    if (index < 0) return res.status(404).json({ error: "Todo not found" });
    todos[index] = { ...todos[index], ...req.body, id: todos[index].id };
    return res.json(todos[index]);
  });
  app.delete("/lab5/todos/:id", (req, res) => {
    const before = todos.length;
    todos = todos.filter((item) => item.id !== Number(req.params.id));
    return before === todos.length ? res.status(404).json({ error: "Todo not found" }) : res.sendStatus(204);
  });
}
