import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Tota Art School | Education That Lights Up Rural Bengal",
  description: "Tota Art School — art education, admissions, student services and Tota Art Gallery.",
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}