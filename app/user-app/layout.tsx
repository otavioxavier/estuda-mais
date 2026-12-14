import Logo from "@/components/commom/logo";
import { UserNav } from "@/components/commom/user-nav";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import Link from "next/link";

export default async function UserAppLayout({ children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const session = await auth.api.getSession({ headers: await headers() });

    return (
        <>
            <header className="border-b border-border/80 bg-paper/80 backdrop-blur">
                <nav className="mx-auto flex h-20 max-w-5xl items-center justify-between px-6">
                    <Link href={"/user-app"}>
                        <Logo theme="ink" />
                    </Link>
                    <UserNav user={session?.user ?? null} />
                </nav>
            </header>
            <div>
                {children}
            </div>
        </>
    )
}
