import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Giovani — Fabric Advisor",
  description: "Natural language fabric recommendations for Giovani's catalog",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-50 antialiased">{children}</body>
    </html>
  )
}
