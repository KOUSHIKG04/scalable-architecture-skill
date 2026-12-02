import "./globals.css";
import "@/components/site/hero.css";
import "@/components/site/faq.css";
import "./fit-screen.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
