'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { CheckCircle } from 'lucide-react'
import BookingForm from '@/components/BookingForm'
import { CreateBookingData } from '@/lib/supabase'
import { TOO_MANY_REQUESTS } from '@/lib/business'

// Browser only: the calendar starts with today's date, and the page is built once per deployment.
const Calendar = dynamic(() => import('@/components/Calendar'), {
  ssr: false,
  loading: () => <div className="h-[29rem] bg-white border border-secondary-200 rounded-xl shadow-lg" />,
})

// Calendar and booking form of one service
export default function ServiceBooking({ serviceId, serviceName }: { serviceId: string; serviceName: string }) {
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null)
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const handleDateRangeSelect = (startDate: Date | null, endDate: Date | null) => {
    setSelectedStartDate(startDate)
    setSelectedEndDate(endDate)
    setShowSuccessMessage(false) // Reset success message when dates change
  }

  const handleBookingSubmit = async (bookingData: CreateBookingData) => {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData),
    })

    if (!response.ok) {
      throw new Error(response.status === 429 ? TOO_MANY_REQUESTS : 'Failed to create booking')
    }

    const result = await response.json()
    return result
  }

  const handleBookingSuccess = () => {
    setShowSuccessMessage(true)
    setSelectedStartDate(null)
    setSelectedEndDate(null)
    // Scroll to success message
    setTimeout(() => {
      document.getElementById('success-message')?.scrollIntoView({ 
        behavior: 'smooth' 
      })
    }, 100)
  }

  return (
    <>
      {showSuccessMessage && (
        <div id="success-message" className="scroll-mt-4 mb-8 bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-600 mr-4" />
            <div>
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                Buchungsanfrage erfolgreich gesendet!
              </h3>
              <p className="text-green-700">
                Vielen Dank für Ihre Anfrage. Monty Lück wird sich schnellstmöglich bei Ihnen melden 
                und Ihre Buchung bestätigen oder weitere Details mit Ihnen besprechen.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <Calendar serviceId={serviceId} onDateRangeSelect={handleDateRangeSelect} minDate={new Date()} />
        <BookingForm
          serviceId={serviceId}
          serviceName={serviceName}
          selectedStartDate={selectedStartDate}
          selectedEndDate={selectedEndDate}
          onSubmit={handleBookingSubmit}
          onSuccess={handleBookingSuccess}
        />
      </div>
    </>
  )
}
