import "./globals.css";
export const metadata = { title: "Folio — collaborative docs", description: "A thoughtful workspace for shared documents." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><main className="workspace-frame">{children}</main></body></html>;
}
