import Link from "next/link";
import type { SessaoResumo } from "@/types";

function formatDate(value: string) {
    return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
    }).format(new Date(value));
}

export default function SessionShelf({ sessoes }: { sessoes: SessaoResumo[] }) {
    if (sessoes.length === 0) {
        return (
            <p className="max-w-xl text-muted-foreground">
                Os estudos ficam nesta estante. O próximo tema abre uma leitura nova, sem apagar as anteriores.
            </p>
        );
    }

    return (
        <section className="w-full max-w-2xl space-y-3">
            <p className="text-sm uppercase tracking-[0.18em] text-muted-foreground">Estante</p>
            <ul className="space-y-2">
                {sessoes.map((sessao) => (
                    <li key={sessao.id}>
                        <Link
                            href={`/user-app/sessao/${sessao.id}`}
                            className="group flex items-baseline justify-between gap-6 rounded-2xl border border-transparent bg-card/70 px-5 py-4 transition-colors hover:border-border hover:bg-card"
                        >
                            <span className="font-reading text-2xl leading-tight group-hover:text-ink">
                                {sessao.titulo}
                            </span>
                            <span className="shrink-0 text-sm text-muted-foreground">
                                {formatDate(sessao.criadoEm)}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
