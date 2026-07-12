import Message from "../models/Message.js";

/**
 * Convert the optional query-string limit into a safe number.
 *
 * Default: 50
 * Minimum: 1
 * Maximum: 100
 */
function getSafeLimit(value) {
    const requestedLimit = Number(value);

    if (!Number.isInteger(requestedLimit)) {
        return 50;
    }

    return Math.min(Math.max(requestedLimit, 1), 100);
}

/**
 * GET /api/messages
 *
 * Returns the most recent messages in chronological order.
 */
export async function getMessages(request, response, next) {
    try {
        const limit = getSafeLimit(request.query.limit);

        // First retrieve the newest messages from MongoDB.
        const messages = await Message.find({})
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        // Chat interfaces normally display oldest to newest.
        messages.reverse();

        response.status(200).json({
            count: messages.length,
            data: messages,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/messages
 *
 * Validates and stores a new chat message.
 */
export async function createMessage(request, response, next) {
    try {
        const { username, text } = request.body ?? {};

        if (typeof username !== "string" || typeof text !== "string") {
            return response.status(400).json({
                message: "Username and message text must be strings.",
            });
        }

        const cleanUsername = username.trim();
        const cleanText = text.trim();

        if (!cleanUsername || !cleanText) {
            return response.status(400).json({
                message: "Username and message text are required.",
            });
        }

        const message = await Message.create({
            username: cleanUsername,
            text: cleanText,
        });

        return response.status(201).json({
            message: "Message created successfully.",
            data: message,
        });
    } catch (error) {
        next(error);
    }
}