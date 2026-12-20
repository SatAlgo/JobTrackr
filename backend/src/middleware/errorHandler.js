const { ZodError } = require("zod");
const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError");

const send = (res, status, code, message, details) =>
  res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });

function notFound(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ field: i.path.join(".") || "body", message: i.message }));
    return send(res, 400, "VALIDATION_ERROR", details[0]?.message || "Invalid input", details);
  }
  if (err instanceof ApiError) return send(res, err.status, err.code, err.message, err.details);
  if (err.type === "entity.parse.failed") return send(res, 400, "INVALID_JSON", "Request body is not valid JSON");
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return send(res, 400, "VALIDATION_ERROR", "Invalid input", details);
  }
  if (err instanceof mongoose.Error.CastError) return send(res, 400, "BAD_REQUEST", `Invalid value for ${err.path}`);

  console.error("[unhandled]", err);
  return send(res, 500, "INTERNAL_ERROR", "Something went wrong. Please try again.");
}

module.exports = { notFound, errorHandler };
