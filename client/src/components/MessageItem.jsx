import {
    formatMessageTimestamp,
} from "../utils/messageUtils";

export default function MessageItem({
    message,
    currentUsername,
}) {
    const isOwnMessage =
        message.username === currentUsername;

    const messageClass = isOwnMessage
        ? "message message--own"
        : "message message--other";

    return (
        <article className={messageClass}>
            <div className="message__metadata">
                <strong>
                    {isOwnMessage
                        ? "You"
                        : message.username}
                </strong>

                <time dateTime={message.createdAt}>
                    {formatMessageTimestamp(
                        message.createdAt
                    )}
                </time>
            </div>

            <p className="message__text">
                {message.text}
            </p>
        </article>
    );
}