import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import {
    connectDatabase,
    disconnectDatabase,
} from "./config/database.js";

const PORT = process.env.PORT || 5000;
const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5173";

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: CLIENT_URL,
        methods: ["GET", "POST"],
    },
});

// This will be used in Phase 4 to access Socket.io
// from the message controller.
app.set("io", io);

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
            `Port ${PORT} is already being used.`
        );
    } else {
        console.error(
            "HTTP server error:",
            error.message
        );
    }

    process.exit(1);
});

async function startServer() {
    try {
        await connectDatabase();

        httpServer.listen(PORT, () => {
            console.log(
                `Server running at http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error(
            "The server was not started because MongoDB could not be reached."
        );

        process.exit(1);
    }
}

let isShuttingDown = false;

async function shutdown(signal) {
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(
        `\n${signal} received. Shutting down gracefully...`
    );

    httpServer.close(async () => {
        await disconnectDatabase();
        process.exit(0);
    });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();