'use client'

import Link from "next/link";
import { motion } from "motion/react";
import type { Sessao } from "@/types";
import Practice from "./practice";

export default function Lesson({
    sessao,
    phase,
    failed,
}: {
    sessao: Sessao
    phase?: string
    failed?: boolean
}) {
    const writing = sessao.questoes.length === 0;
    const hasTitle = sessao.termos.length > 0;

    return (
        <motion.article
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="measure mx-auto py-16"
        >
            <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                {sessao.assunto}
            </p>
            <h1 className="mt-3 font-reading text-4xl leading-tight md:text-5xl">
                {hasTitle ? sessao.titulo : "A aula está sendo escrita"}
            </h1>
            {sessao.termos.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-2">
                    {sessao.termos.map((termo) => (
                        <li
                            key={termo}
                            className="rounded-full bg-secondary px-3 py-1 text-sm text-muted-foreground"
                        >
                            {termo}
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="mt-10 space-y-6">
                    <div className="h-4 w-5/6 rounded-full bg-secondary" />
                    <div className="h-4 w-full rounded-full bg-secondary" />
                    <div className="h-4 w-4/6 rounded-full bg-secondary" />
                </div>
            )}
            {sessao.trechos.length > 0 ? (
                <ol className="mt-12 space-y-14">
                    {sessao.trechos.map((trecho) => (
                        <motion.li
                            key={trecho.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4"
                        >
                            <span className="pt-1 text-sm text-muted-foreground">
                                {String(trecho.ordem).padStart(2, "0")}
                            </span>
                            <div>
                                <h2 className="font-reading text-2xl">{trecho.titulo}</h2>
                                {trecho.texto ? (
                                    <>
                                        <motion.p
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.35 }}
                                            className="mt-4 font-reading text-lg leading-8 text-ink/90"
                                        >
                                            {trecho.texto}
                                        </motion.p>
                                        <p className="mt-4 text-sm text-muted-foreground">
                                            {trecho.fonte}
                                            {trecho.link ? (
                                                <>
                                                    {" · "}
                                                    <Link href={trecho.link} target="_blank" className="text-main">
                                                        Ler a fonte
                                                    </Link>
                                                </>
                                            ) : null}
                                        </p>
                                    </>
                                ) : (
                                    <div className="mt-4 space-y-3">
                                        <div className="h-3 w-full rounded-full bg-secondary" />
                                        <div className="h-3 w-5/6 rounded-full bg-secondary" />
                                        <div className="h-3 w-2/3 rounded-full bg-secondary" />
                                    </div>
                                )}
                            </div>
                        </motion.li>
                    ))}
                </ol>
            ) : null}
            {sessao.questoes.length > 0 ? (
                <Practice questoes={sessao.questoes} />
            ) : null}
            {writing && phase ? (
                <p className={`mt-10 text-sm ${failed ? "text-burnt" : "animate-pulse text-muted-foreground"}`}>
                    {phase}
                </p>
            ) : null}
        </motion.article>
    )
}
