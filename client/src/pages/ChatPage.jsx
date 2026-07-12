import {
    useEffect,
    useState,
} from "react";
import ChatHeader from "../components/ChatHeader";
import MessageInput from "../components/MessageInput";
import MessageList from "../components/MessageList";
import OnlineUsers from "../components/OnlineUsers";
import StatusBanner from "../components/StatusBanner";
import TypingIndicator from "../components/TypingIndicator";
import {
    getMessages,
    sendMessage,
} from "../services/api";
import socket from "../services/socket";
import {
    mergeMessages,
} from "../utils/messageUtils";

export default function ChatPage({
    username,
    onLogout,
}) {
    const [messages, setMessages] = useState([]);

    const [
        connectionStatus,
        setConnectionStatus,
    ] = useState("Connecting");

    const [onlineUsers, setOnlineUsers] =
        useState([]);

    const [typingUsers, setTypingUsers] =
        useState([]);

    const [loadingHistory, setLoadingHistory] =
        useState(true);

    const [sending, setSending] =
        useState(false);

    const [historyError, setHistoryError] =
        useState("");

    const [socketError, setSocketError] =
        useState("");

    const [sendError, setSendError] =
        useState("");

    const [
        historyRequestNumber,
        setHistoryRequestNumber,
    ] = useState(0);

    /**
     * Load previous messages through the REST API.
     */
    useEffect(() => {
        let active = true;

        async function loadMessageHistory() {
            try {
                setLoadingHistory(true);
                setHistoryError("");

                const history = await getMessages();

                if (active) {
                    setMessages(
                        (currentMessages) =>
                            mergeMessages(
                                currentMessages,
                                history
                            )
                    );
                }
            } catch (error) {
                if (active) {
                    setHistoryError(
                        `Unable to load message history: ${error.message}`
                    );
                }
            } finally {
                if (active) {
                    setLoadingHistory(false);
                }
            }
        }

        loadMessageHistory();

        return () => {
            active = false;
        };
    }, [historyRequestNumber]);

    /**
     * Connect to Socket.io and register all real-time listeners.
     */
    useEffect(() => {
        function joinCurrentUser() {
            socket.emit(
                "user:join",
                { username },
                (result) => {
                    if (!result?.ok) {
                        setSocketError(
                            result?.message ||
                            "Unable to register the current user."
                        );
                    }
                }
            );
        }

        function handleConnect() {
            setConnectionStatus("Connected");
            setSocketError("");

            joinCurrentUser();
        }

        function handleDisconnect() {
            setConnectionStatus("Disconnected");
            setOnlineUsers([]);
            setTypingUsers([]);
        }

        function handleConnectionError(error) {
            setConnectionStatus(
                "Connection error"
            );

            setSocketError(
                `Real-time connection failed: ${error.message}`
            );
        }

        function handleNewMessage(message) {
            setMessages(
                (currentMessages) =>
                    mergeMessages(
                        currentMessages,
                        [message]
                    )
            );
        }

        function handleOnlineUsers(payload) {
            const users = Array.isArray(
                payload?.users
            )
                ? payload.users
                : [];

            setOnlineUsers(users);
        }

        function handleTypingUsers(users) {
            const typingConnections =
                Array.isArray(users) ? users : [];

            /*
             * Do not show the current browser as typing.
             */
            const otherUsernames =
                typingConnections
                    .filter(
                        (user) =>
                            user.socketId !== socket.id
                    )
                    .map((user) => user.username)
                    .filter(Boolean);

            /*
             * The same username could be connected from multiple
             * tabs. Display it only once.
             */
            setTypingUsers([
                ...new Set(otherUsernames),
            ]);
        }

        socket.on("connect", handleConnect);

        socket.on(
            "disconnect",
            handleDisconnect
        );

        socket.on(
            "connect_error",
            handleConnectionError
        );

        socket.on(
            "message:new",
            handleNewMessage
        );

        socket.on(
            "users:online",
            handleOnlineUsers
        );

        socket.on(
            "typing:users",
            handleTypingUsers
        );

        if (socket.connected) {
            handleConnect();
        } else {
            socket.connect();
        }

        return () => {
            socket.off(
                "connect",
                handleConnect
            );

            socket.off(
                "disconnect",
                handleDisconnect
            );

            socket.off(
                "connect_error",
                handleConnectionError
            );

            socket.off(
                "message:new",
                handleNewMessage
            );

            socket.off(
                "users:online",
                handleOnlineUsers
            );

            socket.off(
                "typing:users",
                handleTypingUsers
            );

            socket.disconnect();
        };
    }, [username]);

    async function handleSendMessage(text) {
        if (
            connectionStatus !== "Connected"
        ) {
            setSendError(
                "Wait for the real-time connection before sending."
            );

            return false;
        }

        try {
            setSending(true);
            setSendError("");

            const savedMessage =
                await sendMessage({
                    username,
                    text,
                });

            setMessages(
                (currentMessages) =>
                    mergeMessages(
                        currentMessages,
                        [savedMessage]
                    )
            );

            return true;
        } catch (error) {
            setSendError(
                `Message could not be sent: ${error.message}`
            );

            return false;
        } finally {
            setSending(false);
        }
    }

    function handleTypingStart() {
        if (socket.connected) {
            socket.emit("typing:start");
        }
    }

    function handleTypingStop() {
        if (socket.connected) {
            socket.emit("typing:stop");
        }
    }

    return (
        <main className="chat-page">
            <section className="chat-shell">
                <ChatHeader
                    connectionStatus={
                        connectionStatus
                    }
                    onlineUserCount={
                        onlineUsers.length
                    }
                    onLogout={onLogout}
                    username={username}
                />

                <OnlineUsers
                    currentUsername={username}
                    users={onlineUsers}
                />

                <StatusBanner
                    actionLabel="Retry"
                    message={historyError}
                    onAction={() =>
                        setHistoryRequestNumber(
                            (currentNumber) =>
                                currentNumber + 1
                        )
                    }
                />

                <StatusBanner
                    message={socketError}
                />

                <StatusBanner
                    actionLabel="Dismiss"
                    message={sendError}
                    onAction={() =>
                        setSendError("")
                    }
                />

                <MessageList
                    currentUsername={username}
                    loading={loadingHistory}
                    messages={messages}
                />

                <TypingIndicator
                    usernames={typingUsers}
                />

                <MessageInput
                    disabled={
                        connectionStatus !== "Connected"
                    }
                    onSend={handleSendMessage}
                    onTypingStart={handleTypingStart}
                    onTypingStop={handleTypingStop}
                    sending={sending}
                />
            </section>
        </main>
    );
}