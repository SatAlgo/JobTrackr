require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

module.exports = {
  port: Number(process.env.PORT || required("EXPRESS_PORT")),
  mongoUrl: required("MONGO_URL"),
  dbName: required("DB_NAME"),
  corsOrigins: (process.env.CORS_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean),
  clerkSecretKey: process.env.CLERK_SECRET_KEY || "",
  clerkPublishableKey: process.env.CLERK_PUBLISHABLE_KEY || "",
  isTest: process.env.NODE_ENV === "test",
};
