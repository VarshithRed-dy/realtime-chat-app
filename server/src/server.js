import "dotenv/config";
import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import {
    connectDatabase,
    disconnectDatabase,
} from "./config/database.js";

const app = express();

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
    cors({
        origin: CLIENT_URL,
    })
);

app.use(express.json());

app.get("/api/health", (request, response) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    response.status(databaseConnected ? 200 : 503).json({
        status: databaseConnected ? "ok" : "unavailable",
        message: databaseConnected
            ? "Real-time chat server is running."
            : "Server is running, but the database is unavailable.",
        database: databaseConnected ? "connected" : "disconnected",
    });
});

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: CLIENT_URL,
        methods: ["GET", "POST"],
    },
});

io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("disconnect", (reason) => {
        console.log(
            `User disconnected: ${socket.id}. Reason: ${reason}`
        );
    });
});

httpServer.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
        console.error(
            `Port ${PORT} is already in use. Stop the existing process or use another port.`
        );
    } else {
        console.error("HTTP server error:", error.message);
    }

    process.exit(1);
});

async function startServer() {
    try {
        await connectDatabase();

        httpServer.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error(
            "The server was not started because MongoDB could not be reached."
        );

        process.exit(1);
    }
}

async function shutdown(signal) {
    console.log(`\n${signal} received. Shutting down gracefully...`);

    httpServer.close(async () => {
        await disconnectDatabase();
        process.exit(0);
    });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();