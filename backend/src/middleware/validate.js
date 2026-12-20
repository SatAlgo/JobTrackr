// Parses req[source] with a zod schema and stores the clean result in req.valid[source].
module.exports = (schema, source = "body") => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) return next(result.error);
  req.valid = { ...(req.valid || {}), [source]: result.data };
  next();
};
