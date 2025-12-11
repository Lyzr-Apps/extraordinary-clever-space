import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ChromaPal - AI Color Palette Generator',
  description: 'Transform natural language descriptions into harmonically balanced, professionally curated color palettes using AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
