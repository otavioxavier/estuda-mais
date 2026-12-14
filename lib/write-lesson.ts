import { revalidatePath } from "next/cache";
import { generateOutline, generatePassage, generateQuestions } from "@/lib/lesson";
import type { LessonEvent } from "@/lib/lesson-events";
import {
    getSession,
    saveOutline,
    saveOutlineTrechos,
    saveQuestions,
    writeTrecho,
} from "@/lib/sessions";

type Writer = {
    promise: Promise<void>
    listeners: Set<(event: LessonEvent) => void>
    lastPhase: string
}

const writers = new Map<string, Writer>()

export async function writeLesson(
    userId: string,
    sessionId: string,
    emit: (event: LessonEvent) => void,
    signal?: AbortSignal,
) {
    const existing = writers.get(sessionId);
    if (existing) {
        existing.listeners.add(emit);
        const session = await getSession(userId, sessionId);
        if (session) {
            emit({ type: "snapshot", sessao: session });
            emit({ type: "phase", text: existing.lastPhase });
        }
        const onAbort = () => existing.listeners.delete(emit);
        signal?.addEventListener("abort", onAbort, { once: true });
        try {
            await existing.promise;
        } finally {
            signal?.removeEventListener("abort", onAbort);
            existing.listeners.delete(emit);
        }
        return;
    }

    const writer: Writer = {
        promise: Promise.resolve(),
        listeners: new Set([emit]),
        lastPhase: "Abrindo o caderno",
    };
    const onAbort = () => writer.listeners.delete(emit);
    signal?.addEventListener("abort", onAbort, { once: true });
    writer.promise = runWrite(userId, sessionId, (event) => {
        if (event.type === "phase") {
            writer.lastPhase = event.text;
        }
        for (const listener of writer.listeners) {
            listener(event);
        }
    }).finally(() => {
        writers.delete(sessionId);
    });
    writers.set(sessionId, writer);

    try {
        await writer.promise;
    } finally {
        signal?.removeEventListener("abort", onAbort);
        writer.listeners.delete(emit);
    }
}

async function runWrite(
    userId: string,
    sessionId: string,
    emit: (event: LessonEvent) => void,
) {
    let session = await getSession(userId, sessionId);
    if (!session) {
        emit({ type: "fail", message: "Sessão não encontrada." });
        return;
    }

    emit({ type: "snapshot", sessao: session });

    try {
        if (session.termos.length === 0 && session.trechos.length === 0) {
            emit({ type: "phase", text: "Escolhendo o título" });
            const outline = await generateOutline(session.assunto);
            await saveOutline(sessionId, { titulo: outline.titulo, termos: outline.termos });
            const trechos = await saveOutlineTrechos(sessionId, outline.trechos.map((trecho, index) => ({
                ordem: index + 1,
                titulo: trecho.titulo,
                fonte: trecho.fonte,
                link: trecho.link,
            })));
            emit({
                type: "outline",
                titulo: outline.titulo,
                termos: outline.termos,
                trechos,
            });
            session = {
                ...session,
                titulo: outline.titulo,
                termos: outline.termos,
                trechos,
            };
        }

        const outline = {
            titulo: session.titulo,
            termos: session.termos,
            trechos: session.trechos.map((trecho) => ({
                titulo: trecho.titulo,
                fonte: trecho.fonte,
                link: trecho.link,
            })),
        };

        for (const pending of session.trechos.filter((trecho) => trecho.texto.trim() === "")) {
            emit({
                type: "phase",
                text: pending.ordem === 1
                    ? "Escrevendo o primeiro trecho"
                    : pending.ordem === 2
                        ? "Escrevendo o segundo trecho"
                        : "Escrevendo o terceiro trecho",
            });
            const anteriores = session.trechos.filter((trecho) => trecho.texto.trim() !== "");
            const texto = await generatePassage(session.assunto, outline, pending.ordem, anteriores);
            await writeTrecho(sessionId, pending.ordem, texto);
            const trecho = { ...pending, texto };
            session = {
                ...session,
                trechos: session.trechos.map((item) => item.ordem === pending.ordem ? trecho : item),
            };
            emit({ type: "trecho", trecho });
        }

        if (session.questoes.length === 0) {
            emit({ type: "phase", text: "Preparando as questões" });
            const generated = await generateQuestions(session.assunto, session.titulo, session.trechos);
            const questoes = await saveQuestions(sessionId, generated);
            emit({ type: "questoes", questoes });
        }

        revalidatePath(`/user-app/sessao/${sessionId}`);
        revalidatePath("/user-app");
        emit({ type: "done" });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "A aula não pôde ser escrita agora.";
        emit({ type: "fail", message });
    }
}
