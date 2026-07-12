# Real-Time Chat Application

A full-stack real-time chat application built with React, Node.js, Express, Socket.io, MongoDB, and Mongoose.

The application allows multiple users to exchange messages instantly, view previous messages after refreshing the page, see message timestamps, view online users, and see when other users are typing.

## Features

### Required Features

* Send chat messages
* Receive messages instantly through Socket.io
* Retrieve previous messages after refreshing
* Persist messages in MongoDB
* Display message timestamps
* REST API for sending messages
* REST API for retrieving chat history
* Real-time broadcasting to all connected users
* Connection and disconnection handling
* Client-side and server-side validation
* Graceful API and Socket.io error handling

### Bonus Features

* Dummy username-based login
* Username persistence using browser local storage
* Typing indicator
* Online-user list
* Multiple-session count for duplicate usernames
* Responsive web interface
* Automatic scrolling to the newest message
* Connection-status indicator

## Technology Stack

### Frontend

* React
* Vite
* JavaScript
* Socket.io Client
* CSS

### Backend

* Node.js
* Express
* Socket.io
* Mongoose
* CORS
* dotenv

### Database

* MongoDB Atlas

## Project Architecture

```text
realtime-chat-app/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatHeader.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   ├── MessageInput.jsx
│   │   │   ├── MessageItem.jsx
│   │   │   ├── MessageList.jsx
│   │   │   ├── OnlineUsers.jsx
│   │   │   ├── StatusBanner.jsx
│   │   │   └── TypingIndicator.jsx
│   │   ├── pages/
│   │   │   └── ChatPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── utils/
│   │   │   └── messageUtils.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   └── messageController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── Message.js
│   │   ├── routes/
│   │   │   └── messageRoutes.js
│   │   ├── scripts/
│   │   │   └── testDatabase.js
│   │   ├── socket/
│   │   │   └── socketHandler.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Application Flow

### Sending a Message

```text
User submits a message
        ↓
React sends POST /api/messages
        ↓
Express validates the request
        ↓
Mongoose saves the message in MongoDB
        ↓
Backend emits message:new through Socket.io
        ↓
All connected clients receive the saved message
```

### Loading Previous Messages

```text
User opens or refreshes the application
        ↓
React sends GET /api/messages
        ↓
Express retrieves messages from MongoDB
        ↓
Messages are returned in chronological order
        ↓
React displays the chat history
```

## Prerequisites

Install the following before running the project:

* Node.js 20 or newer
* npm
* Git
* MongoDB Atlas account

Verify the installations:

```bash
node --version
npm --version
git --version
```

## Environment Variables

Environment files are not committed to Git.

Create the following files from the provided `.env.example` files.

### Backend Environment

Create:

```text
server/.env
```

Add:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_atlas_connection_string
```

### Frontend Environment

Create:

```text
client/.env
```

Add:

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

Do not place MongoDB credentials inside the frontend environment file.

## Installation

Clone the repository:

```bash
git clone https://github.com/<GITHUB-USERNAME>/realtime-chat-app.git
cd realtime-chat-app
```

### Install Backend Dependencies

```bash
cd server
npm install
```

### Install Frontend Dependencies

Open another Terminal:

```bash
cd client
npm install
```

## Running the Application

### Start the Backend

From the `server` directory:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health endpoint:

```text
http://localhost:5000/api/health
```

### Start the Frontend

From the `client` directory:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## Backend Scripts

Run the development server:

```bash
npm run dev
```

Run the production server:

```bash
npm start
```

Test the MongoDB connection and Message model:

```bash
npm run db:test
```

## Frontend Scripts

Run the development server:

```bash
npm run dev
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## REST API Documentation

### Health Check

```http
GET /api/health
```

Successful response:

```json
{
  "status": "ok",
  "message": "Real-time chat server is running.",
  "database": "connected"
}
```

### Retrieve Chat History

```http
GET /api/messages
```

Optional query parameter:

```text
limit
```

Example:

```http
GET /api/messages?limit=50
```

Successful response:

```json
{
  "count": 2,
  "data": [
    {
      "_id": "message-id",
      "username": "Mary",
      "text": "Hello",
      "createdAt": "2026-07-12T10:00:00.000Z",
      "updatedAt": "2026-07-12T10:00:00.000Z"
    },
    {
      "_id": "message-id",
      "username": "John",
      "text": "Hi Mary",
      "createdAt": "2026-07-12T10:01:00.000Z",
      "updatedAt": "2026-07-12T10:01:00.000Z"
    }
  ]
}
```

### Create a Message

```http
POST /api/messages
Content-Type: application/json
```

Request:

```json
{
  "username": "Mary",
  "text": "Hello everyone"
}
```

Successful response:

```json
{
  "message": "Message created successfully.",
  "data": {
    "_id": "message-id",
    "username": "Mary",
    "text": "Hello everyone",
    "createdAt": "2026-07-12T10:00:00.000Z",
    "updatedAt": "2026-07-12T10:00:00.000Z"
  }
}
```

Possible status codes:

| Status | Meaning                                   |
| ------ | ----------------------------------------- |
| `200`  | Successful GET request                    |
| `201`  | Message created successfully              |
| `400`  | Invalid request or validation failure     |
| `404`  | API route not found                       |
| `500`  | Unexpected server error                   |
| `503`  | Database or real-time service unavailable |

## Socket.io Events

| Event          | Direction         | Purpose                                             |
| -------------- | ----------------- | --------------------------------------------------- |
| `connection`   | Server            | A client establishes a Socket.io connection         |
| `user:join`    | Client to server  | Registers the username for the socket               |
| `message:new`  | Server to clients | Broadcasts a newly saved message                    |
| `typing:start` | Client to server  | Marks a client as typing                            |
| `typing:stop`  | Client to server  | Removes the typing state                            |
| `typing:users` | Server to clients | Sends the current typing-user list                  |
| `users:online` | Server to clients | Sends the current online-user list                  |
| `disconnect`   | Server            | Removes disconnected-user presence and typing state |

## Data Model

A saved message contains:

```javascript
{
  username: String,
  text: String,
  createdAt: Date,
  updatedAt: Date
}
```

Validation rules:

* Username is required.
* Username must contain between 2 and 30 characters.
* Message text is required.
* Message text cannot exceed 1000 characters.
* Leading and trailing whitespace is removed.

## Design Decisions

### React Web Instead of React Native

The assignment allows either React Native or React. React web was selected to provide a reliable cross-platform implementation without requiring Android Studio, an emulator, APK signing, or device-specific networking configuration.

### REST for Persistence

Messages are submitted through the REST API. This keeps validation and database persistence in a clear request-response flow.

### Socket.io for Delivery

After a message is successfully stored in MongoDB, the server broadcasts it through Socket.io. This ensures clients only receive messages that were successfully persisted.

### MongoDB for Chat History

MongoDB stores messages so that chat history remains available after browser refreshes and backend restarts.

### Duplicate Prevention

The REST response and Socket.io event can contain the same message. The frontend merges messages by their MongoDB `_id`, ensuring that each message is displayed only once.

### In-Memory Presence

Online-user and typing state are stored in server memory. This is appropriate for a demonstration running on a single backend instance.

## Assumptions

* The application contains one shared public chat room.
* Username authentication is for demonstration purposes only.
* Usernames are not guaranteed to be unique.
* A username can be connected from multiple browser sessions.
* Messages cannot currently be edited or deleted.
* File attachments are outside the assignment scope.
* Online and typing presence reset when the backend restarts.

## Limitations

* No password-based authentication
* No private chat rooms
* No message editing or deletion
* No message read receipts
* No file or image attachments
* In-memory presence does not support multiple backend server instances without additional shared infrastructure

## Testing

The application was tested using:

* Two browser windows with different usernames
* A normal browser and an incognito browser
* Postman REST requests
* Backend restart and Socket.io reconnection
* Browser refresh and history restoration
* Multiple simultaneous typing users
* Duplicate username sessions
* Invalid and empty request bodies
* MongoDB persistence testing
* Frontend ESLint
* Frontend production build

### Main Validation Scenarios

1. A user can enter a username and join the chat.
2. Two connected users can send and receive messages instantly.
3. Messages appear without refreshing.
4. Chat history remains after refreshing.
5. Messages remain after restarting the backend.
6. Message timestamps are displayed.
7. Online users update after joining and disconnecting.
8. Typing status appears only for other users.
9. Empty messages are rejected.
10. Duplicate messages are not displayed.
11. The interface displays disconnected status when the backend stops.
12. The Socket.io client reconnects after the backend restarts.



## Live Deployment

### Frontend

`https://realtime-chat-app-brown-one.vercel.app/`

### Backend Health Check

`https://realtime-chat-api-ctut.onrender.com/api/health`

### Backend API

`https://realtime-chat-api-ctut.onrender.com/api/messages`

> The backend uses a free hosting instance and may require a brief startup period after inactivity.


## Author

```text
Varshith Reddy
```
