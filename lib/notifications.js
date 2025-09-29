import nodemailer from 'nodemailer'
import twilio from 'twilio'

// Email configuration
const emailTransporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
})

// Twilio configuration
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

export async function sendEmailNotification(to, subject, htmlContent, textContent) {
  try {
    const info = await emailTransporter.sendMail({
      from: process.env.GMAIL_USER,
      to: to,
      subject: subject,
      text: textContent,
      html: htmlContent
    })

    console.log('Email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Email error:', error)
    return { success: false, error: error.message }
  }
}

export async function sendSMSNotification(to, message) {
  try {
    const sms = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    })

    console.log('SMS sent:', sms.sid)
    return { success: true, sid: sms.sid }
  } catch (error) {
    console.error('SMS error:', error)
    return { success: false, error: error.message }
  }
}

export async function sendSessionBookingNotification(patient, sessionDetails) {
  const { name, email, phone } = patient
  const { therapyName, scheduledDate, scheduledTime } = sessionDetails

  const subject = 'Session Booked - Ayur-Connect'
  const emailHtml = `
    <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #2D8B8B;">Session Confirmation</h2>
      <p>Dear ${name},</p>
      <p>Your Panchakarma session has been successfully booked!</p>
      
      <div style="background: #F8FFFE; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #1E3A8A;">Session Details</h3>
        <p><strong>Therapy:</strong> ${therapyName}</p>
        <p><strong>Date:</strong> ${new Date(scheduledDate).toLocaleDateString()}</p>
        <p><strong>Time:</strong> ${scheduledTime}</p>
      </div>
      
      <p>Please arrive 15 minutes early for your appointment. If you need to reschedule, please use the Ayur-Connect app.</p>
      
      <p style="color: #2D8B8B;">Wishing you a healing journey,<br>The Ayur-Connect Team</p>
    </div>
  `
  
  const emailText = `
    Dear ${name},
    
    Your Panchakarma session has been successfully booked!
    
    Session Details:
    - Therapy: ${therapyName}
    - Date: ${new Date(scheduledDate).toLocaleDateString()}
    - Time: ${scheduledTime}
    
    Please arrive 15 minutes early for your appointment.
    
    The Ayur-Connect Team
  `

  const smsMessage = `Hi ${name}! Your ${therapyName} session is booked for ${new Date(scheduledDate).toLocaleDateString()} at ${scheduledTime}. Please arrive 15 minutes early. -Ayur-Connect`

  // Send both email and SMS
  const emailResult = await sendEmailNotification(email, subject, emailHtml, emailText)
  const smsResult = phone ? await sendSMSNotification(phone, smsMessage) : { success: true, skipped: true }

  return {
    email: emailResult,
    sms: smsResult
  }
}