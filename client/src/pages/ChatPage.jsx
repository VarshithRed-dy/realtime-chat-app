import {
    useEffect,
    useState,
} from "react";
import ChatHeader from "../components/ChatHeader";
import MessageInput from "../components/MessageInput";
import MessageList from "../components/MessageList";
import StatusBanner from "../components/StatusBanner";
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
     * Load previous messages using the REST API.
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
     * Connect to Socket.io and listen for
     * real-time messages.
     */
    useEffect(() => {
        function handleConnect() {
            setConnectionStatus("Connected");
            setSocketError("");
        }

        function handleDisconnect() {
            setConnectionStatus("Disconnected");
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

            socket.disconnect();
        };
    }, []);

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

            /*
             * Socket.io will also deliver this message.
             * Merging by _id guarantees that only one
             * copy is displayed.
             */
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

    return (
        <main className="chat-page">
            <section className="chat-shell">
                <ChatHeader
                    connectionStatus={
                        connectionStatus
                    }
                    onLogout={onLogout}
                    username={username}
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

                <MessageInput
                    disabled={
                        connectionStatus !== "Connected"
                    }
                    onSend={handleSendMessage}
                    sending={sending}
                />
            </section>
        </main>
    );
}