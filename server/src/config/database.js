import mongoose from "mongoose";

export async function connectDatabase() {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
        throw new Error(
            "MONGODB_URI is missing. Add it to the server/.env file."
        );
    }

    try {
        const connection = await mongoose.connect(mongoUri);

        console.log(
            `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`
        );

        return connection;
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
}

export async function disconnectDatabase() {
    try {
        await mongoose.disconnect();
        console.log("MongoDB disconnected.");
    } catch (error) {
        console.error("MongoDB disconnection failed:", error.message);
    }
}