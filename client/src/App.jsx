import { useState } from "react";
import LoginForm from "./components/LoginForm";
import ChatPage from "./pages/ChatPage";
import "./App.css";

const USERNAME_STORAGE_KEY =
  "realtime-chat-username";

function getStoredUsername() {
  const savedUsername =
    localStorage
      .getItem(USERNAME_STORAGE_KEY)
      ?.trim();

  if (
    savedUsername &&
    savedUsername.length >= 2 &&
    savedUsername.length <= 30
  ) {
    return savedUsername;
  }

  localStorage.removeItem(
    USERNAME_STORAGE_KEY
  );

  return "";
}

function App() {
  const [username, setUsername] =
    useState(getStoredUsername);

  function handleLogin(name) {
    localStorage.setItem(
      USERNAME_STORAGE_KEY,
      name
    );

    setUsername(name);
  }

  function handleLogout() {
    localStorage.removeItem(
      USERNAME_STORAGE_KEY
    );

    setUsername("");
  }

  if (!username) {
    return (
      <LoginForm
        onLogin={handleLogin}
      />
    );
  }

  return (
    <ChatPage
      onLogout={handleLogout}
      username={username}
    />
  );
}

export default App;