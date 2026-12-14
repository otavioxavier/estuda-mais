import { createGoogleGenerativeAI } from "@ai-sdk/google";

if (typeof window !== "undefined") {
    throw new Error("A chave do Gemini só pode ser usada no servidor.");
}

export const google = createGoogleGenerativeAI({
    apiKey: process.env["GOOGLE_GENERATIVE_AI_API_KEY"],
})