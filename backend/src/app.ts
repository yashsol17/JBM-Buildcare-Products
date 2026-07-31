import express from "express";
import cors from "cors";

import { config } from "./config/env";
import authRoutes from "./modules/auth/auth.routes";

const app = express();

// =========================
// Global Middlewares
// =========================

app.use(
  cors({
    origin: config.frontend.url,
    credentials: true,
  })
);

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// =========================
// Routes
// =========================

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

app.use("/api/v1/auth", authRoutes);

// =========================
// 404 Handler
// =========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

export default app;