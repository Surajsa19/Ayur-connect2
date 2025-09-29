import { Schedule } from '../../../models/Schedule'
import { Feedback } from '../../../models/Feedback'
import { Patient } from '../../../models/Patient'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }

  try {
    // Get today's schedules
    const todaysSchedules = await Schedule.getTodaysSchedules()
    
    // Get all feedback with urgent flags
    const allFeedback = await Feedback.getAllFeedback()
    const urgentAlerts = allFeedback.filter(feedback => 
      feedback.overallFeeling === 1 || 
      feedback.symptoms.includes('Severe Nausea') ||
      feedback.symptoms.includes('Headache')
    ).slice(0, 5) // Top 5 urgent alerts
    
    // Get all patients
    const allPatients = await Patient.getAllPatients()
    
    // Calculate KPIs
    const totalPatientsToday = todaysSchedules.length
    const therapiesCompleted = todaysSchedules.filter(s => s.status === 'completed').length
    const resourceOccupancy = Math.round((therapiesCompleted / Math.max(totalPatientsToday, 1)) * 100)

    res.json({
      todaysSchedules,
      urgentAlerts,
      allPatients,
      kpis: {
        totalPatientsToday,
        therapiesCompleted,
        resourceOccupancy
      }
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
}