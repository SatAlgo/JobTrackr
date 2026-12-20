const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");
const applicationRoutes = require("./routes/application.routes");
const { requireAuth } = require("./middleware/auth");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// verifyToken is injected so tests can replace Clerk with a fake verifier.
function createApp({ verifyToken, corsOrigins = [], clerkPublishableKey = "", clerkSecretKey = "", logRequests = true }) {
  const app = express();

  app.disable("x-powered-by");
    app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  console.log("[cors] allowed origins:", JSON.stringify(corsOrigins));
  app.use(cors({ origin: corsOrigins.includes("*") || corsOrigins.length === 0 ? true : corsOrigins, credentials: false }));
  app.use(express.json({ limit: "100kb" }));
  if (logRequests) app.use(morgan("dev"));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
  });

  // Public sign-in config for the React app (publishable key is safe to expose).
  app.get("/api/clerk/config", (_req, res) => {
    res.json({
      enabled: Boolean(clerkPublishableKey && clerkSecretKey),
      publishable_key: clerkPublishableKey,
      proxy_url: "",
    });
  });

  app.use("/api/applications", requireAuth(verifyToken), applicationRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
