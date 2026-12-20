import cors from "cors";
import express from "express";
import Kambaz, {connect} from "./Kambaz/index.js";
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

await connect(process.env.DATABASE_CONNECTION_STRING || "mongodb://127.0.0.1:27017/webdev_ch6");
app.listen(port, () => {
  console.log(`WebDev server listening on port ${port}`);
});
