import type { Express } from "express";

const number = (value: string) => Number.parseFloat(value);

export default function PathParameters(app: Express) {
  app.get("/lab5/add/:a/:b", (req, res) => res.send(String(number(req.params.a) + number(req.params.b))));
  app.get("/lab5/subtract/:a/:b", (req, res) => res.send(String(number(req.params.a) - number(req.params.b))));
  app.get("/lab5/multiply/:a/:b", (req, res) => res.send(String(number(req.params.a) * number(req.params.b))));
  app.get("/lab5/divide/:a/:b", (req, res) => {
    const divisor = number(req.params.b);
    if (divisor === 0) return res.status(400).json({ error: "Cannot divide by zero" });
    return res.send(String(number(req.params.a) / divisor));
  });
}
