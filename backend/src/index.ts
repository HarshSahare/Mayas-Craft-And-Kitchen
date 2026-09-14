import express from "express";
import { env } from "./config/env";
import cors from "cors";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_URL,
  }),
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    message: "Maya's Craft Kitchen API",
  });
});

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});

export default app;
