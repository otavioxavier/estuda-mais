import TopicForm from "@/components/desk/topic-form";
import SessionShelf from "@/components/desk/session-shelf";
import { auth } from "@/lib/auth";
import { listSessions } from "@/lib/sessions";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function UserApp() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
        redirect("/");
    }

    const sessoes = await listSessions(session.user.id);

    return (
        <section className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-3xl flex-col justify-center gap-12 px-6 py-16">
            <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.22em] text-muted-foreground">Mesa</p>
                <h1 className="font-reading text-5xl leading-tight md:text-6xl">
                    O que você vai estudar?
                </h1>
            </div>
            <TopicForm />
            <SessionShelf sessoes={sessoes} />
        </section>
    )
}
