function getStatusClass(connectionStatus) {
    return connectionStatus
        .toLowerCase()
        .replaceAll(" ", "-");
}

export default function ChatHeader({
    username,
    connectionStatus,
    onlineUserCount,
    onLogout,
}) {
    return (
        <header className="chat-header">
            <div className="chat-header__identity">
                <div
                    aria-hidden="true"
                    className="chat-header__avatar"
                >
                    {username.charAt(0).toUpperCase()}
                </div>

                <div>
                    <h1>Team Chat</h1>

                    <p>
                        Signed in as{" "}
                        <strong>{username}</strong>

                        {connectionStatus ===
                            "Connected" && (
                                <>
                                    {" "}
                                    · {onlineUserCount} online
                                </>
                            )}
                    </p>
                </div>
            </div>

            <div className="chat-header__actions">
                <span
                    aria-live="polite"
                    className={`connection-status connection-status--${getStatusClass(
                        connectionStatus
                    )}`}
                >
                    <span
                        aria-hidden="true"
                        className="connection-status__dot"
                    />

                    {connectionStatus}
                </span>

                <button
                    className="secondary-button"
                    onClick={onLogout}
                    type="button"
                >
                    Logout
                </button>
            </div>
        </header>
    );
}