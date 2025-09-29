import axios from 'axios'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  }

  try {
    const { patientInfo, diagnosis, therapies, duration } = req.body

    // Call OpenAI API to generate optimized schedule
    const aiResponse = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an AI assistant specializing in Ayurvedic Panchakarma treatment planning. Generate a detailed, day-by-day treatment schedule based on patient information and prescribed therapies.`
          },
          {
            role: 'user',
            content: `
              Patient: ${patientInfo.name}, Age: ${patientInfo.age}
              Diagnosis: ${diagnosis}
              Required Therapies: ${therapies.join(', ')}
              Duration: ${duration} days
              
              Please create a detailed ${duration}-day Panchakarma schedule with:
              1. Daily therapy assignments
              2. Proper sequencing (Purvakarma, Pradhanakarma, Paschatkarma)
              3. Rest days and dietary recommendations
              4. Time allocations for each therapy
              
              Return as JSON with structure:
              {
                "schedule": [
                  {
                    "day": 1,
                    "phase": "Purvakarma",
                    "therapies": [
                      {
                        "name": "Abhyanga",
                        "time": "9:00 AM",
                        "duration": "45 minutes",
                        "description": "Full body oil massage",
                        "preInstructions": "Light breakfast",
                        "postInstructions": "Rest for 30 minutes"
                      }
                    ],
                    "diet": "Light, warm foods",
                    "notes": "Begin preparation phase"
                  }
                ]
              }
            `
          }
        ],
        max_tokens: 2000,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    )

    const generatedSchedule = JSON.parse(aiResponse.data.choices[0].message.content)
    
    res.json({
      success: true,
      schedule: generatedSchedule.schedule,
      generatedAt: new Date()
    })

  } catch (error) {
    console.error('AI Schedule generation error:', error)
    
    if (error.response?.status === 401) {
      return res.status(500).json({ 
        error: 'OpenAI API key not configured or invalid' 
      })
    }
    
    // Return a fallback schedule if AI fails
    const fallbackSchedule = [
      {
        day: 1,
        phase: "Purvakarma",
        therapies: [
          {
            name: "Abhyanga",
            time: "9:00 AM",
            duration: "45 minutes",
            description: "Full body oil massage with warm medicated oils",
            preInstructions: "Light breakfast 2 hours before",
            postInstructions: "Rest for 30 minutes, avoid cold foods"
          }
        ],
        diet: "Light, warm foods - khichdi, soup",
        notes: "Begin preparation phase - oil massage to prepare body"
      },
      {
        day: 2,
        phase: "Purvakarma",
        therapies: [
          {
            name: "Swedana",
            time: "9:00 AM",
            duration: "30 minutes",
            description: "Herbal steam therapy",
            preInstructions: "Light meal 2 hours before",
            postInstructions: "Cool shower after 1 hour, hydrate well"
          }
        ],
        diet: "Easily digestible foods",
        notes: "Steam therapy to open channels"
      }
    ]

    res.json({
      success: true,
      schedule: fallbackSchedule,
      generatedAt: new Date(),
      note: "Fallback schedule provided - AI service unavailable"
    })
  }
}