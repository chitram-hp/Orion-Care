export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  console.error("[error]", req.method, req.originalUrl, err.message);
  if (process.env.NODE_ENV !== "production") console.error(err.stack);

  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors || {}).map((e) => e.message).join(", ") || "Validation failed";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID format";
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    message = `Duplicate value for ${field}`;
  } else if (err.name === "MongoServerError" && err.code === 11000) {
    status = 409;
    message = "Duplicate entry";
  }

  res.status(status).json({ message, ...(process.env.NODE_ENV !== "production" && status === 500 ? { detail: err.message } : {}) });
};
