function createTypingText(usernames) {
    if (usernames.length === 0) {
        return "";
    }

    if (usernames.length === 1) {
        return `${usernames[0]} is typing`;
    }

    if (usernames.length === 2) {
        return `${usernames[0]} and ${usernames[1]} are typing`;
    }

    return (
        `${usernames[0]}, ${usernames[1]}, and ` +
        `${usernames.length - 2} others are typing`
    );
}

export default function TypingIndicator({
    usernames,
}) {
    const typingText =
        createTypingText(usernames);

    return (
        <div
            aria-live="polite"
            className="typing-indicator"
        >
            {typingText && (
                <>
                    <span>{typingText}</span>

                    <span
                        aria-hidden="true"
                        className="typing-dots"
                    >
                        <span />
                        <span />
                        <span />
                    </span>
                </>
            )}
        </div>
    );
}