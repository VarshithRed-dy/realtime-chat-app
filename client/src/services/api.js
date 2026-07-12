const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000";

async function parseResponse(response) {
    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.message || "The request failed."
        );
    }

    return result;
}

export async function getMessages() {
    const response = await fetch(
        `${API_URL}/api/messages?limit=50`
    );

    const result = await parseResponse(response);

    return result.data;
}

export async function sendMessage(message) {
    const response = await fetch(
        `${API_URL}/api/messages`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(message),
        }
    );

    const result = await parseResponse(response);

    return result.data;
}