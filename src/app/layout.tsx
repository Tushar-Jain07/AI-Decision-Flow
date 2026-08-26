import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI Decision Flow — Visual AI Workflow Builder",
  description: "Build and execute visual AI decision workflows with React Flow and Inngest. Each node represents an AI decision step powered by GPT.",
  keywords: ["AI", "workflow", "decision tree", "React Flow", "Inngest", "OpenAI"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
