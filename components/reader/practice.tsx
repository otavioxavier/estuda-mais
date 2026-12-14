'use client'

import { useState } from "react";
import type { Questao } from "@/types";
import { cn } from "@/lib/utils";

export default function Practice({ questoes }: { questoes: Questao[] }) {
    if (questoes.length === 0) {
        return null;
    }

    return (
        <section className="mt-20 border-t border-border pt-12">
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Prática</p>
            <h2 className="mt-2 font-reading text-3xl">Cinco questões sobre o que você leu</h2>
            <ol className="mt-10 space-y-10">
                {questoes.map((questao, index) => (
                    <QuestionCard key={questao.id} questao={questao} index={index + 1} />
                ))}
            </ol>
        </section>
    )
}

function QuestionCard({ questao, index }: { questao: Questao, index: number }) {
    const [escolha, setEscolha] = useState("");
    const answered = escolha !== "";
    const correct = escolha === questao.resposta;

    return (
        <li>
            <p className="font-reading text-xl leading-snug">
                <span className="mr-3 text-muted-foreground">{index}.</span>
                {questao.pergunta}
            </p>
            <ul className="mt-4 space-y-2">
                {questao.alternativas.map((alternativa) => {
                    const selected = escolha === alternativa;
                    const isAnswer = alternativa === questao.resposta;
                    return (
                        <li key={alternativa}>
                            <button
                                type="button"
                                onClick={() => setEscolha(alternativa)}
                                className={cn(
                                    "w-full rounded-xl border px-4 py-3 text-left transition-colors",
                                    !answered && "border-border bg-card hover:border-ink/30",
                                    answered && selected && correct && "border-main bg-main/10 text-ink",
                                    answered && selected && !correct && "border-burnt bg-burnt/10",
                                    answered && !selected && isAnswer && "border-main/40 bg-main/5",
                                    answered && !selected && !isAnswer && "border-transparent text-muted-foreground",
                                )}
                            >
                                {alternativa}
                            </button>
                        </li>
                    );
                })}
            </ul>
            {answered ? (
                <p className={cn("mt-3 font-reading text-lg", correct ? "text-main" : "text-burnt")}>
                    {correct ? "Isso." : `A resposta é ${questao.resposta}.`}
                    <span className="mt-2 block text-base text-ink/80">{questao.explicacao}</span>
                </p>
            ) : null}
        </li>
    )
}
