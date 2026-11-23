import type { Express, Request, Response } from "express";

function calculator(req: Request, res: Response) {
  const a = Number.parseFloat(String(req.query.a ?? ""));
  const b = Number.parseFloat(String(req.query.b ?? ""));
  const operation = String(req.query.operation ?? "");
  if (Number.isNaN(a) || Number.isNaN(b)) return res.status(400).json({ error: "Invalid numbers" });
  const operations: Record<string, () => number> = {
    add: () => a + b,
    subtract: () => a - b,
    multiply: () => a * b,
    divide: () => a / b,
  };
  if (!(operation in operations)) return res.status(400).json({ error: "Unknown operation" });
  if (operation === "divide" && b === 0) return res.status(400).json({ error: "Cannot divide by zero" });
  return res.json({ a, b, operation, result: operations[operation]() });
}

export default function QueryParameters(app: Express) {
  app.get("/lab5/calculator", calculator);
}
