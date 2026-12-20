const env = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");
const createApp = require("./app");
const { createClerkVerifier } = require("./middleware/auth");

async function start() {
  await connectDB(env.mongoUrl, env.dbName);
  console.log(`[db] connected to ${env.dbName}`);

  const app = createApp({
    verifyToken: createClerkVerifier(env.clerkSecretKey),
    corsOrigins: env.corsOrigins,
    clerkPublishableKey: env.clerkPublishableKey,
    clerkSecretKey: env.clerkSecretKey,
  });
  const server = app.listen(env.port, "127.0.0.1", () => console.log(`[api] listening on :${env.port}`));

  const shutdown = async () => {
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

start().catch((err) => {
  console.error("[startup] failed:", err.message);
  process.exit(1);
});
