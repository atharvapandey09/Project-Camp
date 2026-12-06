
import { ApiError } from "../utils/api-error.js";

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body); 

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return res.status(400).json(new ApiError(400, "Validation failed", errors)); // return stops execution
  }

  req.body = result.data; // parsed data lives on .data, and it goes on req
  next(); // hand over to the next handler
};

export { validate };
