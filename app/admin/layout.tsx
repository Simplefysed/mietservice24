import type { Metadata } from 'next'

// Result pages of the links in the admin mails: not for search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
