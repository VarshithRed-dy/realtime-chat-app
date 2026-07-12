import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import messageRoutes from "./routes/messageRoutes.js";
import {
    errorHandler,
    notFoundHandler,
} from "./middleware/errorHandler.js";

const app = express();

const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5173";

app.use(
    cors({
        origin: CLIENT_URL,
    })
);

// Parse JSON bodies and reject unusually large requests.
app.use(
    express.json({
        limit: "10kb",
    })
);

/**
 * Health check
 *
 * Confirms whether both the server and database are available.
 */
app.get("/api/health", (request, response) => {
    const databaseConnected =
        mongoose.connection.readyState === 1;

    response
        .status(databaseConnected ? 200 : 503)
        .json({
            status: databaseConnected ? "ok" : "unavailable",
            message: databaseConnected
                ? "Real-time chat server is running."
                : "Server is running, but the database is unavailable.",
            database: databaseConnected
                ? "connected"
                : "disconnected",
        });
});

/**
 * Message REST APIs
 */
app.use("/api/messages", messageRoutes);

/**
 * These must remain after all valid routes.
 */
app.use(notFoundHandler);
app.use(errorHandler);

export default app;