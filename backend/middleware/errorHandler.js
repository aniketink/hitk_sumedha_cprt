/**
 * Global error handler middleware.
 * Returns structured JSON errors with appropriate status codes.
 */
function errorHandler(err, _req, res, _next) {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal server error";

    if (status >= 500) {
        console.error(`[ERROR] ${status} — ${message}`);
        if (err.stack) console.error(err.stack);
    }

    res.status(status).json({
        error: message,
        ...(err.code && { code: err.code }),
        ...(err.details && { details: err.details }),
    });
}

module.exports = { errorHandler };
