import { useEffect, useState } from "react";
import {
  getMessages,
  sendMessage,
} from "./services/api";
import socket from "./services/socket";
import "./App.css";

function mergeMessages(
  currentMessages,
  incomingMessages
) {
  const messagesById = new Map();

  currentMessages.forEach((message) => {
    messagesById.set(message._id, message);
  });

  incomingMessages.forEach((message) => {
    messagesById.set(message._id, message);
  });

  return [...messagesById.values()].sort(
    (firstMessage, secondMessage) =>
      new Date(firstMessage.createdAt) -
      new Date(secondMessage.createdAt)
  );
}

function App() {
  const [username, setUsername] = useState("");
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [connectionStatus, setConnectionStatus] =
    useState("Connecting");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    function handleConnect() {
      setConnectionStatus("Connected");
      setError("");
    }

    function handleDisconnect() {
      setConnectionStatus("Disconnected");
    }

    function handleConnectionError(connectionError) {
      setConnectionStatus("Connection error");
      setError(
        `Real-time connection failed: ${connectionError.message}`
      );
    }

    function handleNewMessage(message) {
      setMessages((currentMessages) =>
        mergeMessages(currentMessages, [message])
      );
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on(
      "connect_error",
      handleConnectionError
    );
    socket.on("message:new", handleNewMessage);

    socket.connect();

    async function loadMessageHistory() {
      try {
        const history = await getMessages();

        if (!cancelled) {
          setMessages((currentMessages) =>
            mergeMessages(
              currentMessages,
              history
            )
          );
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message);
        }
      }
    }

    loadMessageHistory();

    return () => {
      cancelled = true;

      socket.off("connect", handleConnect);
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

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanUsername = username.trim();
    const cleanText = text.trim();

    if (!cleanUsername) {
      setError("Enter a username.");
      return;
    }

    if (!cleanText) {
      setError("Enter a message.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const savedMessage = await sendMessage({
        username: cleanUsername,
        text: cleanText,
      });

      /*
       * The socket event should also deliver this message.
       * Merging by MongoDB _id prevents duplicates regardless
       * of whether the REST response or socket event arrives first.
       */
      setMessages((currentMessages) =>
        mergeMessages(
          currentMessages,
          [savedMessage]
        )
      );

      setText("");
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="page">
      <section className="chat">
        <header className="chat__header">
          <div>
            <h1>Real-Time Chat</h1>
            <p>Phase 4 Socket.io Test</p>
          </div>

          <span
            className={`connection-status connection-status--${connectionStatus
              .toLowerCase()
              .replaceAll(" ", "-")}`}
          >
            {connectionStatus}
          </span>
        </header>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <section className="messages">
          {messages.length === 0 ? (
            <p className="messages__empty">
              No messages yet.
            </p>
          ) : (
            messages.map((message) => (
              <article
                className="message"
                key={message._id}
              >
                <div className="message__header">
                  <strong>
                    {message.username}
                  </strong>

                  <time>
                    {new Date(
                      message.createdAt
                    ).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </div>

                <p>{message.text}</p>
              </article>
            ))
          )}
        </section>

        <form
          className="message-form"
          onSubmit={handleSubmit}
        >
          <input
            aria-label="Username"
            maxLength={30}
            onChange={(event) =>
              setUsername(event.target.value)
            }
            placeholder="Username"
            value={username}
          />

          <div className="message-form__row">
            <input
              aria-label="Message"
              maxLength={1000}
              onChange={(event) =>
                setText(event.target.value)
              }
              placeholder="Type a message..."
              value={text}
            />

            <button
              disabled={sending}
              type="submit"
            >
              {sending ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default App;