import "dotenv/config";
import mongoose from "mongoose";
import {
    connectDatabase,
    disconnectDatabase,
} from "../config/database.js";
import Message from "../models/Message.js";

async function testDatabase() {
    let testMessage;

    try {
        await connectDatabase();

        testMessage = await Message.create({
            username: "Phase2Tester",
            text: "MongoDB connection and Message model verified.",
        });

        console.log("\nTest message created successfully:");
        console.log({
            id: testMessage._id.toString(),
            username: testMessage.username,
            text: testMessage.text,
            createdAt: testMessage.createdAt,
            updatedAt: testMessage.updatedAt,
        });

        const savedMessage = await Message.findById(testMessage._id).lean();

        if (!savedMessage) {
            throw new Error("The test message could not be read back.");
        }

        console.log("\nTest message read successfully from MongoDB.");

        await Message.deleteOne({
            _id: testMessage._id,
        });

        console.log("Test message removed successfully.");
        console.log("\nDatabase test passed.");
    } catch (error) {
        console.error("\nDatabase test failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (
            testMessage?._id &&
            mongoose.connection.readyState === 1
        ) {
            await Message.deleteOne({
                _id: testMessage._id,
            }).catch(() => { });
        }

        await disconnectDatabase();
    }
}

testDatabase();