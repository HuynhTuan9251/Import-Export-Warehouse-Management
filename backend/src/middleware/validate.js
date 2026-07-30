/**
 * Zod schema validation middleware factory.
 * Usage: validate(schema) where schema is a Zod schema.
 * Validates req.body against the schema.
 */
const validate = (schema) => {
  return (req, res, next) => {
    try {
      const parsed = schema.parse(req.body);
      req.body = parsed; // replace with parsed (cleaned) data
      next();
    } catch (error) {
      // Pass ZodError to centralized error handler
      next(error);
    }
  };
};

export default validate;
