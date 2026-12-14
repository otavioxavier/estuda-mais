import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import type { Questao, Trecho } from "@/types";

const outlineSchema = z.object({
    titulo: z.string().min(2),
    termos: z.array(z.string()).min(2).max(6),
    trechos: z.array(z.object({
        titulo: z.string().min(2),
        fonte: z.string().min(2),
        link: z.string().min(4),
    })).min(3).max(3),
});

const passageSchema = z.object({
    texto: z.string().min(40),
});

const questionsSchema = z.object({
    questoes: z.array(z.object({
        pergunta: z.string().min(8),
        alternativas: z.array(z.string()).min(4).max(4),
        resposta: z.string().min(1),
        explicacao: z.string().min(12),
    })).min(5).max(5),
});

export type LessonOutline = z.infer<typeof outlineSchema>;

const MODELS = [
    "gemini-2.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-2.5-flash",
];

function isBusy(error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return /503|429|high demand|try again later|RESOURCE_EXHAUSTED|unavailable/i.test(message);
}

function client() {
    const apiKey = process.env["GOOGLE_GENERATIVE_AI_API_KEY"];
    if (!apiKey) {
        throw new Error("A chave do Gemini não está configurada.");
    }
    return new GoogleGenerativeAI(apiKey);
}

function sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateJson<T>(schema: z.ZodType<T>, prompt: string): Promise<T> {
    const genAI = client();
    for (const name of MODELS) {
        const model = genAI.getGenerativeModel({
            model: name,
            generationConfig: { responseMimeType: "application/json" },
        });

        for (let attempt = 0; attempt < 3; attempt += 1) {
            try {
                const response = await model.generateContent(prompt);
                const text = response.response.text().replace(/```json|```/g, "").trim();
                return schema.parse(JSON.parse(text));
            } catch (error) {
                const message = error instanceof Error ? error.message : String(error);
                if (/404|not found|no longer available/i.test(message)) {
                    break;
                }
                if (!isBusy(error)) {
                    throw error;
                }
                await sleep(700 * (attempt + 1));
            }
        }
    }

    throw new Error("O Gemini está cheio agora. A aula continua daqui quando a fila aliviar.");
}

export async function generateOutline(assunto: string): Promise<LessonOutline> {
    return generateJson(outlineSchema, `Planeje uma aula curta em português sobre: ${assunto}.

Responda apenas um JSON:
{
  "titulo": "string",
  "termos": ["string"],
  "trechos": [
    { "titulo": "string", "fonte": "string", "link": "string" }
  ]
}

Regras:
- título claro, sem aspas
- 2 a 6 termos-chave
- exatamente 3 trechos, só com título, fonte e um link para aprofundar
- os três trechos cobrem o assunto sem se repetir`);
}

export async function generatePassage(
    assunto: string,
    outline: LessonOutline,
    ordem: number,
    anteriores: Array<Pick<Trecho, "titulo" | "texto">>,
): Promise<string> {
    const planned = outline.trechos[ordem - 1];
    const previous = anteriores
        .map((trecho) => `- ${trecho.titulo}: ${trecho.texto.slice(0, 180)}`)
        .join("\n");

    const parsed = await generateJson(passageSchema, `Escreva o trecho ${ordem} de 3 de uma aula em português sobre: ${assunto}.

Título da aula: ${outline.titulo}
Título deste trecho: ${planned.titulo}
Fonte: ${planned.fonte}

Trechos já escritos:
${previous || "(nenhum)"}

Responda apenas um JSON: { "texto": "string" }

O texto tem 120 a 180 palavras, contínuo, sem listas, e não repete os trechos anteriores.`);

    return parsed.texto;
}

export async function generateQuestions(
    assunto: string,
    titulo: string,
    trechos: Array<Pick<Trecho, "titulo" | "texto">>,
): Promise<Array<Omit<Questao, "id">>> {
    const reading = trechos
        .map((trecho) => `## ${trecho.titulo}\n${trecho.texto}`)
        .join("\n\n");

    const parsed = await generateJson(questionsSchema, `Crie 5 questões de múltipla escolha em português sobre a aula "${titulo}" (${assunto}).

Texto da aula:
${reading}

Responda apenas um JSON:
{
  "questoes": [
    {
      "pergunta": "string",
      "alternativas": ["string", "string", "string", "string"],
      "resposta": "string",
      "explicacao": "string"
    }
  ]
}

A resposta deve ser igual a uma das alternativas. A explicação já vem pronta e sucinta.`);

    return parsed.questoes.map((questao) => ({
        pergunta: questao.pergunta,
        alternativas: questao.alternativas,
        resposta: questao.alternativas.includes(questao.resposta)
            ? questao.resposta
            : questao.alternativas[0],
        explicacao: questao.explicacao,
    }));
}
