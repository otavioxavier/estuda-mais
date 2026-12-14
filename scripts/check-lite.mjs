
const key = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const name = "gemini-flash-lite-latest";
const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${name}:generateContent?key=${key}`,
  {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: "Responda apenas ok" }] }] }),
    signal: AbortSignal.timeout(20000),
  },
);
const data = await response.json();
const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
console.log(response.status, text.slice(0, 40) || JSON.stringify(data.error ?? data).slice(0, 220));
