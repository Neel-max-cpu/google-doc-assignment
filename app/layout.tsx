import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata = {
  title: "Folio - collaborative docs",
  description: "A thoughtful workspace for shared documents, inspired from google doc.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body>
        <main className="workspace-frame">{children}</main>
      </body>
    </html>
  );
}
