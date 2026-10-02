import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import { config } from "./config/env.js";
import { globalRateLimit } from "./middlewares/rateLimit.js";
import authRoutes from "./modules/auth/auth.routes.js";
import productsRoutes from "./modules/products/products.routes.js";
import categoriesRoutes from "./modules/products/categories.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import addressesRoutes from "./modules/addresses/addresses.routes.js";
import cartRoutes from "./modules/cart/cart.routes.js";
import ordersRoutes from "./modules/orders/orders.routes.js";
import batchesRoutes from "./modules/batches/batches.routes.js";
import paymentsRoutes from "./modules/payments/payments.routes.js";
import reportsRoutes from "./modules/reports/reports.routes.js";
import contactRoutes from "./modules/contact/contact.routes.js";
import quotesRoutes from "./modules/quotes/quotes.routes.js";
import quotationsRoutes from "./modules/quotations/quotations.routes.js";
import customersRoutes from "./modules/customers/customers.routes.js";
import pushTokensRoutes from "./modules/push-tokens/push-tokens.routes.js";
import crmRoutes from "./modules/crm/crm.routes.js";
import reviewsRoutes from "./modules/reviews/reviews.routes.js";
import leadsRoutes from "./modules/leads/leads.routes.js";
import tasksRoutes from "./modules/tasks/tasks.routes.js";
import notificationsRoutes from "./modules/notifications/notifications.routes.js";
import searchRoutes from "./modules/search/search.routes.js";
import rawMaterialsRoutes from "./modules/raw-materials/raw-materials.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

// Required for express-rate-limit to see the real client IP (not the load
// balancer's) once this sits behind a reverse proxy in production; harmless
// locally since there's no proxy to trust.
if (config.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

// =========================
// Global Middlewares
// =========================

app.use(
  helmet({
    // This API is deliberately called cross-origin (frontend on a different
    // port/domain). Helmet's default same-origin CORP silently blocks that
    // at the browser level even when CORS headers are otherwise valid — a
    // well-known conflict between the two, not a security requirement here.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: config.frontend.url,
    credentials: true,
  })
);

app.use(globalRateLimit);

app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buf) => {
      (req as express.Request).rawBody = buf;
    },
  })
);

app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.use(cookieParser());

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
app.use("/api/v1/products", productsRoutes);
app.use("/api/v1/categories", categoriesRoutes);
app.use("/api/v1/users", usersRoutes);
app.use("/api/v1/addresses", addressesRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/orders", ordersRoutes);
app.use("/api/v1/batches", batchesRoutes);
app.use("/api/v1/payments", paymentsRoutes);
app.use("/api/v1/reports", reportsRoutes);
app.use("/api/v1/contact", contactRoutes);
app.use("/api/v1/quotes", quotesRoutes);
app.use("/api/v1/quotations", quotationsRoutes);
app.use("/api/v1/customers", customersRoutes);
app.use("/api/v1/push-tokens", pushTokensRoutes);
app.use("/api/v1/crm", crmRoutes);
app.use("/api/v1/reviews", reviewsRoutes);
app.use("/api/v1/leads", leadsRoutes);
app.use("/api/v1/tasks", tasksRoutes);
app.use("/api/v1/notifications", notificationsRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/raw-materials", rawMaterialsRoutes);

// =========================
// 404 Handler
// =========================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// =========================
// Global Error Handler
// =========================

app.use(errorHandler);

export default app;