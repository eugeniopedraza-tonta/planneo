import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { HtmlLang } from "@/components/site-chrome";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Planneo — Proveedores para eventos en Monterrey", template: "%s | Planneo" },
  description: "Encuentra salones, banquete, DJ, fotógrafos y más para tu boda, XV años o evento corporativo en Monterrey. Compara y escribe directo por WhatsApp.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F1",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={inter.variable}>
      <body className="min-h-svh flex flex-col">
        <HtmlLang />
        {children}
      </body>
    </html>
  );
}
