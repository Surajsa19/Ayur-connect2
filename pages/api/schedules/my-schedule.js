import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { Schedule } from '../../../models/Schedule'
import { Patient } from '../../../models/Patient'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }

  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' })
  }

  try {
    // Get patient info
    const patient = await Patient.findByEmail(session.user.email)
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' })
    }

    // Get patient's schedule
    const schedules = await Schedule.findByPatientId(patient._id)

    res.json({ schedules })
  } catch (error) {
    console.error('Schedule fetch error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}