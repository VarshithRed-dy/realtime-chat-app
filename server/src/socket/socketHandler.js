/**
 * Stores the relationship between a temporary Socket.io
 * connection ID and its username.
 *
 * Map<socketId, username>
 */
const connectedUsers = new Map();

/**
 * Stores socket IDs that are currently typing.
 */
const typingSocketIds = new Set();

function normalizeUsername(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim();
}

/**
 * Creates a list of unique online users.
 *
 * If the same username is open in more than one browser tab,
 * connectionCount will show how many sessions are active.
 */
function createOnlineUsersPayload() {
    const connectionsByUsername = new Map();

    connectedUsers.forEach((username) => {
        const currentCount =
            connectionsByUsername.get(username) || 0;

        connectionsByUsername.set(
            username,
            currentCount + 1
        );
    });

    const users = [...connectionsByUsername.entries()]
        .map(([username, connectionCount]) => ({
            username,
            connectionCount,
        }))
        .sort((firstUser, secondUser) =>
            firstUser.username.localeCompare(
                secondUser.username
            )
        );

    return {
        userCount: users.length,
        connectionCount: connectedUsers.size,
        users,
    };
}

/**
 * Creates the list of connections currently typing.
 *
 * The socket ID lets each browser remove itself from the
 * displayed typing list.
 */
function createTypingUsersPayload() {
    return [...typingSocketIds]
        .map((socketId) => ({
            socketId,
            username: connectedUsers.get(socketId),
        }))
        .filter((user) => Boolean(user.username));
}

function emitOnlineUsers(io) {
    io.emit(
        "users:online",
        createOnlineUsersPayload()
    );
}

function emitTypingUsers(io) {
    io.emit(
        "typing:users",
        createTypingUsersPayload()
    );
}

/**
 * Registers Socket.io events.
 */
export default function registerSocketHandlers(io) {
    io.on("connection", (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        /**
         * Register the username associated with this connection.
         */
        socket.on(
            "user:join",
            (payload, acknowledge) => {
                const username = normalizeUsername(
                    payload?.username
                );

                if (
                    username.length < 2 ||
                    username.length > 30
                ) {
                    if (typeof acknowledge === "function") {
                        acknowledge({
                            ok: false,
                            message:
                                "Username must contain between 2 and 30 characters.",
                        });
                    }

                    return;
                }

                connectedUsers.set(
                    socket.id,
                    username
                );

                socket.data.username = username;

                console.log(
                    `${username} joined using socket ${socket.id}`
                );

                emitOnlineUsers(io);

                if (typeof acknowledge === "function") {
                    acknowledge({
                        ok: true,
                    });
                }
            }
        );

        /**
         * Mark this socket as typing.
         */
        socket.on("typing:start", () => {
            if (!connectedUsers.has(socket.id)) {
                return;
            }

            const wasAdded =
                !typingSocketIds.has(socket.id);

            typingSocketIds.add(socket.id);

            if (wasAdded) {
                emitTypingUsers(io);
            }
        });

        /**
         * Mark this socket as no longer typing.
         */
        socket.on("typing:stop", () => {
            const wasRemoved =
                typingSocketIds.delete(socket.id);

            if (wasRemoved) {
                emitTypingUsers(io);
            }
        });

        /**
         * Remove all temporary state when the browser disconnects.
         */
        socket.on("disconnect", (reason) => {
            const username =
                connectedUsers.get(socket.id);

            typingSocketIds.delete(socket.id);
            connectedUsers.delete(socket.id);

            emitTypingUsers(io);
            emitOnlineUsers(io);

            console.log(
                `Socket disconnected: ${socket.id}. ` +
                `User: ${username || "unknown"}. ` +
                `Reason: ${reason}`
            );
        });
    });
}