export default function OnlineUsers({
    users,
    currentUsername,
}) {
    return (
        <section
            aria-label="Online users"
            className="online-users"
        >
            <div className="online-users__heading">
                <span
                    aria-hidden="true"
                    className="online-users__status-dot"
                />

                <strong>
                    {users.length}{" "}
                    {users.length === 1
                        ? "user"
                        : "users"}{" "}
                    online
                </strong>
            </div>

            <div className="online-users__list">
                {users.length === 0 ? (
                    <span className="online-users__empty">
                        Waiting for presence information...
                    </span>
                ) : (
                    users.map((user) => {
                        const isCurrentUser =
                            user.username === currentUsername;

                        return (
                            <span
                                className="online-user"
                                key={user.username}
                            >
                                <span
                                    aria-hidden="true"
                                    className="online-user__avatar"
                                >
                                    {user.username
                                        .charAt(0)
                                        .toUpperCase()}
                                </span>

                                <span>
                                    {isCurrentUser
                                        ? `${user.username} (You)`
                                        : user.username}
                                </span>

                                {user.connectionCount > 1 && (
                                    <span className="online-user__sessions">
                                        {user.connectionCount} sessions
                                    </span>
                                )}
                            </span>
                        );
                    })
                )}
            </div>
        </section>
    );
}