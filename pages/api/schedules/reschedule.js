import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { Schedule } from '../../../models/Schedule'
import { Patient } from '../../../models/Patient'

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    res.setHeader('Allow', ['PUT'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }

  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' })
  }

  try {
    const { scheduleId, newDate, newTime, reason } = req.body
    
    // Get patient info
    const patient = await Patient.findByEmail(session.user.email)
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' })
    }

    // Verify schedule belongs to patient
    const schedule = await Schedule.findById(scheduleId)
    if (!schedule || schedule.patientId.toString() !== patient._id.toString()) {
      return res.status(404).json({ error: 'Schedule not found' })
    }

    // Update schedule with reschedule request
    const updated = await Schedule.update(scheduleId, {
      requestedDate: newDate ? new Date(newDate) : null,
      requestedTime: newTime,
      rescheduleReason: reason,
      status: 'reschedule_requested',
      requestedAt: new Date()
    })

    if (updated) {
      res.json({ success: true, message: 'Reschedule request submitted' })
    } else {
      res.status(500).json({ error: 'Failed to update schedule' })
    }
  } catch (error) {
    console.error('Reschedule error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}