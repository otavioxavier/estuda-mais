
import { GoogleGenerativeAI } from "@google/generative-ai";
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
const names = ["gemini-flash-lite-latest", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite"];
for (const name of names) {
  try {
    const model = genAI.getGenerativeModel({ model: name });
    const response = await model.generateContent("Responda apenas a palavra ok");
    console.log(name, "OK", JSON.stringify(response.response.text().slice(0, 30)));
  } catch (error) {
    console.log(name, "FAIL", String(error.message).replace(/\s+/g, " ").slice(0, 180));
  }
}
