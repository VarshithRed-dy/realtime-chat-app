/**
 * Registers all Socket.io connection-level event handlers.
 */
export default function registerSocketHandlers(io) {
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        socket.on("disconnect", (reason) => {
            console.log(
                `Socket disconnected: ${socket.id}. Reason: ${reason}`
            );
        });
    });
}