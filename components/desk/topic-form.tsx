'use client'

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { startSession } from "@/app/actions";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export default function TopicForm() {
    const [error, action, isPending] = useActionState(startSession, null);

    return (
        <form action={action} className="w-full max-w-2xl">
            <div className="flex items-stretch rounded-2xl border border-border bg-card p-1.5 shadow-[0_20px_50px_-28px_rgba(26,24,20,0.45)]">
                <Input
                    name="assunto"
                    required
                    minLength={2}
                    placeholder="Fotossíntese, República Velha, funções do primeiro grau..."
                    className="h-14 border-0 bg-transparent text-base shadow-none focus-visible:ring-0 md:text-lg"
                />
                <Button
                    disabled={isPending}
                    className="h-14 rounded-xl px-5 text-base"
                    type="submit"
                >
                    {isPending ? "Abrindo" : "Estudar"}
                    <ArrowRight />
                </Button>
            </div>
            {error ? <p className="mt-3 text-sm text-burnt">{error}</p> : null}
        </form>
    )
}
