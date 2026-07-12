import "dotenv/config";
import cors from "cors";
import express from "express";
import http from "http";
import { Server } from "socket.io";

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const app = express();

// Allow the React frontend to call the backend.
app.use(
    cors({
        origin: CLIENT_URL,
    })
);

app.use(express.json());

// Temporary health API used to confirm the backend is running.
app.get("/api/health", (request, response) => {
    response.status(200).json({
        status: "ok",
        message: "Chat backend is running",
    });
});

// Socket.io must use the same HTTP server as Express.
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: CLIENT_URL,
        methods: ["GET", "POST"],
    },
});

io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on("disconnect", () => {
        console.log(`Socket disconnected: ${socket.id}`);
    });
});

httpServer.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
});