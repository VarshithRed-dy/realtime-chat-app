export default function StatusBanner({
    message,
    actionLabel,
    onAction,
}) {
    if (!message) {
        return null;
    }

    return (
        <div
            className="status-banner"
            role="alert"
        >
            <span>{message}</span>

            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    type="button"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}