const { createRemoteJWKSet, jwtVerify } = require("jose");
const ApiError = require("../utils/ApiError");

// Default verifier: Clerk session tokens (RS256) checked against Clerk's JWKS.
function createClerkVerifier(secretKey) {
  if (!secretKey) return async () => { throw new ApiError(503, "Authentication is not configured", "AUTH_UNAVAILABLE"); };
  const jwks = createRemoteJWKSet(new URL("https://api.clerk.com/v1/jwks"), {
    headers: { Authorization: `Bearer ${secretKey}`, "User-Agent": "jobtrackr-api" },
    cacheMaxAge: 60 * 60 * 1000,
  });
  return async (token) => {
    const { payload } = await jwtVerify(token, jwks, { algorithms: ["RS256"], clockTolerance: 5 });
    return { userId: payload.sub };
  };
}

// Bearer header only: cookie auth would make cross-origin requests carry the session (CSRF risk).
function extractToken(req) {
  const header = req.headers.authorization || "";
  return header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
}

function requireAuth(verifyToken) {
  return async (req, _res, next) => {
    const token = extractToken(req);
    if (!token) return next(ApiError.unauthorized());
    try {
      req.user = await verifyToken(token);
      if (!req.user?.userId) throw new Error("Token has no subject");
      next();
    } catch (err) {
      next(err instanceof ApiError ? err : ApiError.unauthorized("Invalid or expired session"));
    }
  };
}

module.exports = { createClerkVerifier, requireAuth };
