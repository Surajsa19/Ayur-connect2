import clientPromise from '../lib/mongodb'
import { ObjectId } from 'mongodb'

export class Patient {
  static async create(patientData) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    const patient = {
      ...patientData,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await db.collection('patients').insertOne(patient)
    return { ...patient, _id: result.insertedId }
  }

  static async findByEmail(email) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('patients').findOne({ email })
  }

  static async findById(id) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('patients').findOne({ _id: new ObjectId(id) })
  }

  static async update(id, updateData) {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    const result = await db.collection('patients').updateOne(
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

  static async getAllPatients() {
    const client = await clientPromise
    const db = client.db('ayurconnect')
    
    return await db.collection('patients').find({}).toArray()
  }
}