import {
    useEffect,
    useRef,
    useState,
} from "react";

const MAX_MESSAGE_LENGTH = 1000;
const TYPING_STOP_DELAY = 800;

export default function MessageInput({
    onSend,
    onTypingStart,
    onTypingStop,
    sending,
    disabled,
}) {
    const [text, setText] = useState("");

    const typingTimerReference =
        useRef(null);

    const typingStartedReference =
        useRef(false);

    function clearTypingTimer() {
        if (typingTimerReference.current) {
            clearTimeout(
                typingTimerReference.current
            );

            typingTimerReference.current = null;
        }
    }

    function stopTyping() {
        clearTypingTimer();

        if (typingStartedReference.current) {
            typingStartedReference.current =
                false;

            onTypingStop();
        }
    }

    function scheduleTypingStop() {
        clearTypingTimer();

        typingTimerReference.current =
            setTimeout(() => {
                stopTyping();
            }, TYPING_STOP_DELAY);
    }

    function handleTextChange(event) {
        const nextText = event.target.value;

        setText(nextText);

        if (disabled || sending) {
            return;
        }

        if (!nextText.trim()) {
            stopTyping();
            return;
        }

        if (!typingStartedReference.current) {
            typingStartedReference.current =
                true;

            onTypingStart();
        }

        scheduleTypingStop();
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const cleanText = text.trim();

        if (!cleanText || sending || disabled) {
            return;
        }

        stopTyping();

        const sentSuccessfully =
            await onSend(cleanText);

        if (sentSuccessfully) {
            setText("");
        }
    }

    useEffect(() => {
        return () => {
            clearTypingTimer();
        };
    }, []);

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
                    onChange={handleTextChange}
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
                        <span aria-hidden="true">
                            {" "}
                            →
                        </span>
                    </>
                )}
            </button>
        </form>
    );
}