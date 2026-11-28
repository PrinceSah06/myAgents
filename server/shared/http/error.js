export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

export const sendSuccess = (res, data, options = {}) => {
  const { status = 200, message } = options;
  return res.status(status).json({ success: true, ...(message && { message }), data });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "ROUTE_NOT_FOUND", message: `Route ${req.method} ${req.originalUrl} was not found` },
  });
};

export const errorHandler = (error, req, res, _next) => {
  let normalizedError = error;
  if (error?.name === "ValidationError") {
    normalizedError = new AppError(400, "VALIDATION_ERROR", "The submitted data is invalid");
  } else if (error?.name === "CastError") {
    normalizedError = new AppError(400, "INVALID_ID", "The supplied resource id is invalid");
  } else if (error?.code === 11000) {
    normalizedError = new AppError(409, "RESOURCE_CONFLICT", "This resource already exists");
  } else if (typeof error?.code === "string" && error.code.startsWith("auth/")) {
    normalizedError = new AppError(401, "INVALID_AUTH_TOKEN", "The sign-in token is invalid or expired");
  } else if (error?.isAxiosError) {
    normalizedError = new AppError(502, "UPSTREAM_SERVICE_ERROR", "A required service is temporarily unavailable");
  }

  const isKnown = normalizedError instanceof AppError;
  const status = isKnown ? normalizedError.status : 500;

  if (!isKnown) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  res.status(status).json({
    success: false,
    error: {
      code: isKnown ? normalizedError.code : "INTERNAL_SERVER_ERROR",
      message: isKnown ? normalizedError.message : "An unexpected server error occurred",
      ...(isKnown && normalizedError.details ? { details: normalizedError.details } : {}),
    },
  });
};
