import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { crimsonPro, josefinSans, sourceSans } from "@/utils/fonts";

export const metadata: Metadata = {
  title: "Estuda+",
  description: "Sala de leitura para estudar com resumos e questões",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="pt-br">
        <body
          className={`${sourceSans.variable} ${crimsonPro.variable} ${josefinSans.variable} min-h-screen font-sans antialiased`}
        >
          {children}
          <Toaster />
        </body>
      </html>
  );
}
