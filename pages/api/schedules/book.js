import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { Schedule } from '../../../models/Schedule'
import { Patient } from '../../../models/Patient'
import { sendSessionBookingNotification } from '../../../lib/notifications'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }

  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' })
  }

  try {
    const { therapyName, scheduledDate, scheduledTime, description } = req.body
    
    // Get patient info
    const patient = await Patient.findByEmail(session.user.email)
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' })
    }

    // Create schedule record
    const schedule = await Schedule.create({
      patientId: patient._id,
      therapyName,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      description,
      status: 'scheduled'
    })

    // Send notifications
    try {
      const notificationResults = await sendSessionBookingNotification(patient, {
        therapyName,
        scheduledDate,
        scheduledTime
      })
      
      console.log('Notification results:', notificationResults)
    } catch (notificationError) {
      console.error('Notification error:', notificationError)
      // Don't fail the booking if notifications fail
    }

    res.json({ success: true, schedule })
  } catch (error) {
    console.error('Schedule booking error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}