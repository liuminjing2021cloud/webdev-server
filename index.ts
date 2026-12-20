import cors from "cors";
import express from "express";
import Kambaz, { connect } from "./Kambaz/index.js";
import Lab5 from "./Lab5/index.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "WebDev A6 server is running" });
});

Lab5(app);
Kambaz(app);

app.listen(port, () => {
  console.log(`WebDev server listening on port ${port}`);
});

const uri = process.env.DATABASE_CONNECTION_STRING ||
  (process.env.RENDER ? undefined : "mongodb://127.0.0.1:27017/webdev_ch6");
if (uri) {
  connect(uri).catch(() => {
    console.error("MongoDB unavailable. Check the database configuration and network access.");
    process.exit(1);
  });
} else {
  console.warn("DATABASE_CONNECTION_STRING not set. Database routes are unavailable.");
}
