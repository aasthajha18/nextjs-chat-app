const API_BASE_URL = "http://127.0.0.1:8000/api"


export async function* getStreamedResponse(query: string, model: string = "gpt-3.5-turbo") {
    const params = new URLSearchParams({
        query,
        model,
    });

    console.log("params",params.toString());
    const url = `${API_BASE_URL}/chat?${params.toString()}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
        throw new Error("Failed to get response reader");
    }
    const decoder = new TextDecoder();
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            yield decoder.decode(value);
        }
    } finally {
        reader.releaseLock();
    }
}