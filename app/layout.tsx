import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { SITE_URL, business } from '@/lib/business'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

// Every page sets its own title and description with pageMetadata() from lib/seo.ts.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: business.name,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="de">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
