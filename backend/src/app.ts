import express from "express";
import cors from "cors";

import { config } from "./config/env";
const app = express();

app.use(express.json());

app.use(
  cors({
    origin: config.frontend.url,
    credentials: true,
  })
);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

export default app;