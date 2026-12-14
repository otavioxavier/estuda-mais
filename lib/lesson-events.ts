import type { Questao, Sessao, Trecho } from "@/types";

export type LessonEvent =
    | { type: "phase"; text: string }
    | { type: "snapshot"; sessao: Sessao }
    | { type: "outline"; titulo: string; termos: string[]; trechos: Trecho[] }
    | { type: "trecho"; trecho: Trecho }
    | { type: "questoes"; questoes: Questao[] }
    | { type: "fail"; message: string }
    | { type: "done" }

export function applyLessonEvent(sessao: Sessao, event: LessonEvent): Sessao {
    if (event.type === "snapshot") {
        return event.sessao;
    }
    if (event.type === "outline") {
        return {
            ...sessao,
            titulo: event.titulo,
            termos: event.termos,
            trechos: event.trechos,
        };
    }
    if (event.type === "trecho") {
        const exists = sessao.trechos.some((trecho) => trecho.ordem === event.trecho.ordem);
        return {
            ...sessao,
            trechos: exists
                ? sessao.trechos.map((trecho) => (
                    trecho.ordem === event.trecho.ordem ? event.trecho : trecho
                ))
                : [...sessao.trechos, event.trecho].sort((a, b) => a.ordem - b.ordem),
        };
    }
    if (event.type === "questoes") {
        return {
            ...sessao,
            questoes: event.questoes,
        };
    }
    return sessao;
}
