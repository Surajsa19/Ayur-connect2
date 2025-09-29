import { getServerSession } from 'next-auth/next'
import { authOptions } from '../../../lib/auth'
import { Patient } from '../../../models/Patient'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  
  if (!session) {
    return res.status(401).json({ error: 'Not authenticated' })
  }

  try {
    if (req.method === 'GET') {
      const patient = await Patient.findByEmail(session.user.email)
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' })
      }
      res.json(patient)
    } else if (req.method === 'PUT') {
      const { name, phone } = req.body
      const updated = await Patient.update(session.user.id, { name, phone })
      
      if (updated) {
        res.json({ success: true })
      } else {
        res.status(404).json({ error: 'Patient not found' })
      }
    } else {
      res.setHeader('Allow', ['GET', 'PUT'])
      res.status(405).end(`Method ${req.method} Not Allowed`)
    }
  } catch (error) {
    console.error('Profile API error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}