import React, { useState } from 'react'
import { ArrowLeft, Calendar, Clock, CheckCircle } from 'lucide-react'

const ScheduleBooking = ({ onNavigate, therapy = null }) => {
  const [formData, setFormData] = useState({
    therapyName: therapy?.name || '',
    scheduledDate: '',
    scheduledTime: '',
    description: therapy?.description || ''
  })
  const [isBooking, setIsBooking] = useState(false)
  const [isBooked, setIsBooked] = useState(false)

  const therapyOptions = [
    'Abhyanga - Full Body Oil Massage',
    'Shirodhara - Oil Pouring Therapy',
    'Virechana - Purgation Therapy',
    'Swedana - Steam Therapy',
    'Nasya - Nasal Administration',
    'Basti - Medicated Enema'
  ]

  const timeSlots = [
    '9:00 AM', '10:00 AM', '11:00 AM',
    '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsBooking(true)

    try {
      const response = await fetch('/api/schedules/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setIsBooked(true)
        setTimeout(() => {
          onNavigate('schedule')
        }, 3000)
      } else {
        throw new Error('Failed to book session')
      }
    } catch (error) {
      console.error('Booking error:', error)
      alert('Failed to book session. Please try again.')
    } finally {
      setIsBooking(false)
    }
  }

  if (isBooked) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">Session Booked!</h2>
            <p className="text-gray-600 mb-4">Your session has been scheduled successfully.</p>
            <p className="text-sm text-gray-500">
              You will receive email and SMS notifications with the details.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="flex items-center gap-4 p-6 border-b border-gray-100">
        <button
          onClick={() => onNavigate('schedule')}
          className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-medium">Book Session</h1>
      </div>

      {/* Form */}
      <div className="flex-1 overflow-auto">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Therapy Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Therapy
            </label>
            <select
              value={formData.therapyName}
              onChange={(e) => setFormData({ ...formData, therapyName: e.target.value })}
              className="w-full border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              required
            >
              <option value="">Choose a therapy...</option>
              {therapyOptions.map((therapy) => (
                <option key={therapy} value={therapy}>
                  {therapy}
                </option>
              ))}
            </select>
          </div>

          {/* Date Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Preferred Date
            </label>
            <input
              type="date"
              value={formData.scheduledDate}
              onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
              className="w-full border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              required
            />
          </div>

          {/* Time Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-2" />
              Preferred Time
            </label>
            <div className="grid grid-cols-3 gap-2">
              {timeSlots.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => setFormData({ ...formData, scheduledTime: time })}
                  className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    formData.scheduledTime === time
                      ? 'bg-primary text-white'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Any special requirements or preferences..."
              rows={3}
              className="w-full border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={isBooking || !formData.therapyName || !formData.scheduledDate || !formData.scheduledTime}
              className="w-full bg-primary text-white rounded-xl py-4 font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isBooking ? 'Booking Session...' : 'Book Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ScheduleBooking