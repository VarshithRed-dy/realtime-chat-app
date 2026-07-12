/**
 * Handles requests that do not match any API route.
 */
export function notFoundHandler(request, response) {
    response.status(404).json({
        message: `Route not found: ${request.method} ${request.originalUrl}`,
    });
}

/**
 * Handles errors passed from controllers and middleware.
 *
 * The four parameters are required for Express to recognize
 * this function as error-handling middleware.
 */
export function errorHandler(
    error,
    request,
    response,
    next
) {
    console.error("Request failed:", error);

    if (
        error instanceof SyntaxError &&
        error.status === 400 &&
        "body" in error
    ) {
        return response.status(400).json({
            message: "The request body contains invalid JSON.",
        });
    }

    if (error.name === "ValidationError") {
        const validationErrors = Object.values(
            error.errors
        ).map(
            (validationError) => validationError.message
        );

        return response.status(400).json({
            message: "Message validation failed.",
            errors: validationErrors,
        });
    }

    if (error.statusCode) {
        return response.status(error.statusCode).json({
            message: error.message,
        });
    }

    return response.status(500).json({
        message: "An unexpected server error occurred.",
    });
}