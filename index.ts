import cors from "cors";
import express from "express";
import Kambaz from "./Kambaz/index.js";
import Lab5 from "./Lab5/index.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "WebDev A5 server is running" });
});

Lab5(app);
Kambaz(app);

app.listen(port, () => {
  console.log(`WebDev server listening on port ${port}`);
});
