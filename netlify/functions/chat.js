exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: "Method not allowed" })
    };
  }

  const key = process.env.OPENROUTER_API_KEY;

  if (!key) {
    return {
      statusCode: 503,
      body: JSON.stringify({
        error: "AI API key is not configured yet."
      })
    };
  }

  try {
    const { messages = [] } = JSON.parse(event.body || "{}");

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "openai/gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are Stardive AI, a helpful conversational assistant."
            },
            ...messages
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "AI request failed");
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        reply: data.choices[0].message.content
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
