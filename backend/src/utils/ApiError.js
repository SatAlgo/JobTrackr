class ApiError extends Error {
  constructor(status, message, code = "ERROR", details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) {
    return new ApiError(400, message, "BAD_REQUEST", details);
  }

  static unauthorized(message = "Not signed in") {
    return new ApiError(401, message, "UNAUTHORIZED");
  }

  static notFound(message = "Resource not found") {
    return new ApiError(404, message, "NOT_FOUND");
  }
}

module.exports = ApiError;
