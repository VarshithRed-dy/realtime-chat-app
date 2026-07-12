/**
 * Combines message arrays while preventing duplicates.
 *
 * REST responses and Socket.io events may deliver the same
 * message in a different order. MongoDB _id is used as the
 * unique identifier.
 */
export function mergeMessages(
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

/**
 * Formats a MongoDB timestamp for display.
 */
export function formatMessageTimestamp(timestamp) {
    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}