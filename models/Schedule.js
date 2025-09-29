import clientPromise from '../lib/mongodb'
import { ObjectId } from 'mongodb'

export class Schedule {
  static async create(scheduleData) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    const schedule = {
      ...scheduleData,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await db.collection('schedules').insertOne(schedule)
    return { ...schedule, _id: result.insertedId }
  }

  static async findByPatientId(patientId) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('schedules').find({ 
      patientId: new ObjectId(patientId) 
    }).sort({ scheduledDate: 1 }).toArray()
  }

  static async findById(id) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('schedules').findOne({ _id: new ObjectId(id) })
  }

  static async update(id, updateData) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    const result = await db.collection('schedules').updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          ...updateData, 
          updatedAt: new Date() 
        } 
      }
    )
    
    return result.matchedCount > 0
  }

  static async getTodaysSchedules() {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    const today = new Date()
    const startOfDay = new Date(today.setHours(0, 0, 0, 0))
    const endOfDay = new Date(today.setHours(23, 59, 59, 999))
    
    return await db.collection('schedules').aggregate([
      {
        $match: {
          scheduledDate: {
            $gte: startOfDay,
            $lte: endOfDay
          }
        }
      },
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
        $sort: { scheduledDate: 1 }
      }
    ]).toArray()
  }
}