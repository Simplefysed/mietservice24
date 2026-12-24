import { notFound } from 'next/navigation'

// The buttons on this page create real bookings, so it only exists on the development server.
export default function TestBookingLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === 'production') notFound()
  return children
}
