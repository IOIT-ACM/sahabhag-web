import { hash } from 'bcryptjs'
import { MongoClient } from 'mongodb'
import * as fs from 'fs'
import * as path from 'path'

// Load .env.local manually
const envPath = path.join(process.cwd(), '.env.local')
const envContent = fs.readFileSync(envPath, 'utf-8')
envContent.split('\n').forEach(line => {
  const [key, ...values] = line.split('=')
  if (key && values.length) {
    process.env[key.trim()] = values.join('=').trim()
  }
})

async function seedAdmin() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('MONGODB_URI not found in environment variables')
    process.exit(1)
  }

  const client = new MongoClient(uri)

  try {
    await client.connect()
    console.log('Connected to MongoDB')

    const db = client.db()
    const users = db.collection('users')

    // Check if admin already exists
    const existingAdmin = await users.findOne({ email: 'admin@sahabhag.com' })
    if (existingAdmin) {
      console.log('Admin user already exists')
      return
    }

    // Create admin user
    const hashedPassword = await hash('admin123', 12)
    
    await users.insertOne({
      email: 'admin@sahabhag.com',
      password: hashedPassword,
      role: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    console.log('✅ Admin user created successfully!')
    console.log('   Email: admin@sahabhag.com')
    console.log('   Password: admin123')
    console.log('')
    console.log('⚠️  Remember to change the password after first login!')
  } catch (error) {
    console.error('Error seeding admin:', error)
    process.exit(1)
  } finally {
    await client.close()
  }
}

seedAdmin()
