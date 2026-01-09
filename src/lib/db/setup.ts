// Database setup script - run with: npm run db:setup
import { createIndexes } from './collections'
import { clientPromise } from './mongodb'

async function setup(): Promise<void> {
  console.warn('Setting up database indexes...')
  
  try {
    await createIndexes()
    console.warn('Database indexes created successfully!')
  } catch (error) {
    console.error('Error creating indexes:', error)
    process.exit(1)
  } finally {
    const client = await clientPromise
    await client.close()
    process.exit(0)
  }
}

setup()
