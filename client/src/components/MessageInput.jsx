import { useState } from "react";

const MAX_MESSAGE_LENGTH = 1000;

export default function MessageInput({
    onSend,
    sending,
    disabled,
}) {
    const [text, setText] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        const cleanText = text.trim();

        if (!cleanText || sending || disabled) {
            return;
        }

        const sentSuccessfully =
            await onSend(cleanText);

        if (sentSuccessfully) {
            setText("");
        }
    }

    return (
        <form
            className="message-input"
            onSubmit={handleSubmit}
        >
            <div className="message-input__field">
                <label
                    className="visually-hidden"
                    htmlFor="message-text"
                >
                    Message
                </label>

                <input
                    disabled={disabled || sending}
                    id="message-text"
                    maxLength={MAX_MESSAGE_LENGTH}
                    onChange={(event) =>
                        setText(event.target.value)
                    }
                    placeholder={
                        disabled
                            ? "Waiting for connection..."
                            : "Type a message..."
                    }
                    type="text"
                    value={text}
                />

                <span className="character-count">
                    {text.length}/{MAX_MESSAGE_LENGTH}
                </span>
            </div>

            <button
                className="send-button"
                disabled={
                    disabled ||
                    sending ||
                    !text.trim()
                }
                type="submit"
            >
                {sending ? (
                    "Sending..."
                ) : (
                    <>
                        Send
                        <span aria-hidden="true"> →</span>
                    </>
                )}
            </button>
        </form>
    );
}