import { useState } from "react";

export default function LoginForm({ onLogin }) {
    const [username, setUsername] = useState("");
    const [error, setError] = useState("");

    function handleSubmit(event) {
        event.preventDefault();

        const cleanUsername = username.trim();

        if (!cleanUsername) {
            setError("Please enter your name.");
            return;
        }

        if (cleanUsername.length < 2) {
            setError(
                "Username must contain at least 2 characters."
            );
            return;
        }

        if (cleanUsername.length > 30) {
            setError(
                "Username cannot exceed 30 characters."
            );
            return;
        }

        setError("");
        onLogin(cleanUsername);
    }

    return (
        <main className="login-page">
            <section className="login-card">
                <div className="login-card__icon">
                    <span aria-hidden="true">💬</span>
                </div>

                <h1>Real-Time Chat</h1>

                <p className="login-card__description">
                    Enter your name to join the conversation.
                </p>

                <form
                    className="login-form"
                    onSubmit={handleSubmit}
                >
                    <label htmlFor="username">
                        Display name
                    </label>

                    <input
                        autoFocus
                        id="username"
                        maxLength={30}
                        onChange={(event) => {
                            setUsername(event.target.value);

                            if (error) {
                                setError("");
                            }
                        }}
                        placeholder="Enter your name"
                        type="text"
                        value={username}
                    />

                    {error && (
                        <p
                            className="form-error"
                            role="alert"
                        >
                            {error}
                        </p>
                    )}

                    <button
                        className="primary-button"
                        type="submit"
                    >
                        Join chat
                    </button>
                </form>

                <p className="login-card__note">
                    No password is required for this demonstration.
                </p>
            </section>
        </main>
    );
}