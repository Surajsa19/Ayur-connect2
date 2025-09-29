import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { Feedback } from '../../../models/Feedback'
import { Patient } from '../../../models/Patient'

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
    const { overallFeeling, symptoms, notes } = req.body
    
    // Get patient info
    const patient = await Patient.findByEmail(session.user.email)
    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' })
    }

    // Create feedback record
    const feedback = await Feedback.create({
      patientId: patient._id,
      overallFeeling,
      symptoms,
      notes,
      submittedDate: new Date()
    })

    res.json({ success: true, feedback })
  } catch (error) {
    console.error('Feedback submission error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}