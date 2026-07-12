import {
    useEffect,
    useRef,
} from "react";
import MessageItem from "./MessageItem";

export default function MessageList({
    messages,
    currentUsername,
    loading,
}) {
    const bottomReference = useRef(null);

    useEffect(() => {
        if (!loading) {
            bottomReference.current?.scrollIntoView({
                behavior:
                    messages.length > 1
                        ? "smooth"
                        : "auto",
            });
        }
    }, [messages, loading]);

    if (loading) {
        return (
            <section className="message-list message-list--centered">
                <div
                    aria-label="Loading messages"
                    className="loading-spinner"
                    role="status"
                />

                <p>Loading previous messages...</p>
            </section>
        );
    }

    return (
        <section
            aria-label="Chat messages"
            aria-live="polite"
            className="message-list"
            role="log"
        >
            {messages.length === 0 ? (
                <div className="empty-state">
                    <span
                        aria-hidden="true"
                        className="empty-state__icon"
                    >
                        💬
                    </span>

                    <h2>No messages yet</h2>

                    <p>
                        Send the first message to start the
                        conversation.
                    </p>
                </div>
            ) : (
                messages.map((message) => (
                    <MessageItem
                        currentUsername={currentUsername}
                        key={message._id}
                        message={message}
                    />
                ))
            )}

            <div ref={bottomReference} />
        </section>
    );
}