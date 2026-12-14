import { BookCopy } from "lucide-react"
import { cn } from "@/lib/utils"

interface LogoProps {
    theme: "blue" | "light" | "ink",
    className?: string
}

export default function Logo({ theme, className }: LogoProps) {
    const color = theme === "light" ? "text-white" : theme === "ink" ? "text-ink" : "text-main";

    return (
      <div className={cn("flex items-center gap-2", color, className)}>
        <BookCopy className="size-5" />
        <span className="font-brand text-xl font-semibold tracking-tight">Estuda+</span>
      </div>
    )
}
