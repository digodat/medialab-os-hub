import { geistMono } from "@/lib/fonts/geist-mono";

export default function MultiClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={geistMono.variable}>{children}</div>;
}
