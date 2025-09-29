import clientPromise from '../lib/mongodb'
import { ObjectId } from 'mongodb'

export class Feedback {
  static async create(feedbackData) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    const feedback = {
      ...feedbackData,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await db.collection('feedback').insertOne(feedback)
    return { ...feedback, _id: result.insertedId }
  }

  static async findByPatientId(patientId) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('feedback').find({ 
      patientId: new ObjectId(patientId) 
    }).sort({ createdAt: -1 }).toArray()
  }

  static async getLatestByPatientId(patientId) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('feedback').findOne(
      { patientId: new ObjectId(patientId) },
      { sort: { createdAt: -1 } }
    )
  }

  static async getAllFeedback() {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('feedback').aggregate([
      {
        $lookup: {
          from: 'patients',
          localField: 'patientId',
          foreignField: '_id',
          as: 'patient'
        }
      },
      {
        $unwind: '$patient'
      },
      {
        $sort: { createdAt: -1 }
      }
    ]).toArray()
  }
}