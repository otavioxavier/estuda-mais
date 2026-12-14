'use client'

import { useEffect, useState } from "react";
import type { Sessao } from "@/types";
import { applyLessonEvent, type LessonEvent } from "@/lib/lesson-events";
import Lesson from "./lesson";

const EVENT_TYPES = ["phase", "snapshot", "outline", "trecho", "questoes", "fail", "done"] as const;

export default function LessonStream({ sessao }: { sessao: Sessao }) {
    const [live, setLive] = useState(sessao);
    const [phase, setPhase] = useState(sessao.questoes.length === 0 ? "Abrindo o caderno" : "");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (sessao.questoes.length > 0) {
            return;
        }

        const source = new EventSource(`/api/lessons/${sessao.id}`);
        let done = false;

        const onEvent = (message: MessageEvent<string>) => {
            let event: LessonEvent;
            try {
                event = JSON.parse(message.data) as LessonEvent;
            } catch {
                return;
            }

            if (event.type === "phase") {
                setPhase(event.text);
                setError(null);
                return;
            }
            if (event.type === "fail") {
                setError(event.message);
                source.close();
                return;
            }
            if (event.type === "done") {
                done = true;
                setPhase("");
                setError(null);
                source.close();
                return;
            }
            setLive((current) => applyLessonEvent(current, event));
        };

        for (const type of EVENT_TYPES) {
            source.addEventListener(type, onEvent);
        }
        source.onerror = () => {
            if (done || source.readyState === EventSource.CONNECTING) {
                return;
            }
            if (source.readyState === EventSource.CLOSED) {
                setError("A conexão com a aula caiu. Recarregue a página para continuar.");
            }
        };

        return () => {
            source.close();
        };
    }, [sessao.id, sessao.questoes.length]);

    return (
        <Lesson sessao={live} phase={error ?? phase} failed={Boolean(error)} />
    );
}
