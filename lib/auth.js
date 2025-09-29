import GoogleProvider from 'next-auth/providers/google'
import { MongoDBAdapter } from '@next-auth/mongodb-adapter'
import clientPromise from './mongodb'

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  ],
  adapter: MongoDBAdapter(clientPromise),
  callbacks: {
    async session({ session, user }) {
      // Add user id to session
      session.user.id = user.id
      return session
    },
    async signIn({ user, account, profile }) {
      if (account.provider === 'google') {
        // Store additional user info when signing in with Google
        const client = await clientPromise
        const db = client.db('ayurconnect')
        
        await db.collection('patients').updateOne(
          { email: user.email },
          {
            $set: {
              name: user.name,
              email: user.email,
              image: user.image,
              provider: 'google',
              updatedAt: new Date()
            },
            $setOnInsert: {
              createdAt: new Date(),
              currentDay: 1,
              totalDays: 21,
              currentTherapy: null,
              phone: null
            }
          },
          { upsert: true }
        )
      }
      return true
    }
  },
  session: {
    strategy: 'database'
  },
  pages: {
    signIn: '/login'
  }
}