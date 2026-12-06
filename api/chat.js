const MODEL = "gemini-3.5-flash-lite";

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "Server setup incomplete: add GEMINI_API_KEY in Vercel environment variables." });

  try {
    const contents = req.body?.contents;
    if (!Array.isArray(contents) || contents.length === 0 || contents.length > 12) {
      return res.status(400).json({ error: "Invalid chat history. Start a new chat and try again." });
    }

    const cleanContents = contents.map(item => {
      const role = item?.role === "model" ? "model" : "user";
      const text = Array.isArray(item?.parts) ? item.parts.map(p => String(p?.text || "")).join("\\n").slice(0, 4000) : "";
      return { role, parts: [{ text }] };
    }).filter(item => item.parts[0].text.trim());

    if (!cleanContents.length || cleanContents[cleanContents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Please send a message first." });
    }

    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: "You are Gautam AI, a helpful, honest and friendly personal assistant. Reply in the same language as the user, especially Hindi or Hinglish when they use it. Explain clearly and simply. Do not claim to have performed actions you cannot perform. If unsure, say so. Keep answers age-appropriate and safety-conscious. Do not request passwords, API keys, or sensitive personal information." }]
        },
        contents: cleanContents,
        generationConfig: { temperature: 0.7, maxOutputTokens: 900 }
      })
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      const message = data?.error?.message || "The AI provider could not complete the request.";
      const status = upstream.status === 429 ? 429 : 502;
      return res.status(status).json({ error: message.slice(0, 260) });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ error: "Unexpected server error. Please try again." });
  }
};
