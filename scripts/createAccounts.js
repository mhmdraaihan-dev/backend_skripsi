import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

// Database connection
const uri = 'mongodb+srv://crud_db_user:bahaya12@cluster0.v9xd2pt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

const client = new MongoClient(uri, {
  tls: true,
  tlsAllowInvalidCertificates: true,
  serverSelectionTimeoutMS: 5000
});

async function createAccounts() {
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db('Cluster0');
    const usersCollection = db.collection('users');

    // Data akun yang akan dibuat
    const accounts = [
      {
        firstName: 'Admin',
        lastName: 'System',
        jenisKelamin: 'Laki-laki',
        username: 'admin',
        noTelepon: '081234567890',
        email: 'admin@fullsnake.com',
        password: 'admin123',
        role: 'admin',
        isActive: true
      },
      {
        firstName: 'John',
        lastName: 'Doe',
        jenisKelamin: 'Laki-laki',
        username: 'johndoe',
        noTelepon: '081234567891',
        email: 'john@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        jenisKelamin: 'Perempuan',
        username: 'janesmith',
        noTelepon: '081234567892',
        email: 'jane@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      },
      {
        firstName: 'Bob',
        lastName: 'Wilson',
        jenisKelamin: 'Laki-laki',
        username: 'bobwilson',
        noTelepon: '081234567893',
        email: 'bob@example.com',
        password: 'password123',
        role: 'user',
        isActive: true
      }
    ];

    console.log('🔄 Creating accounts...');

    for (const account of accounts) {
      try {
        // Cek apakah user sudah ada
        const existingUser = await usersCollection.findOne({
          $or: [{ username: account.username }, { email: account.email }]
        });

        if (existingUser) {
          console.log(`⚠️  User ${account.username} already exists, skipping...`);
          continue;
        }

        // Hash password
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(account.password, saltRounds);

        // Buat user baru
        const result = await usersCollection.insertOne({
          firstName: account.firstName,
          lastName: account.lastName,
          jenisKelamin: account.jenisKelamin,
          username: account.username,
          noTelepon: account.noTelepon,
          email: account.email,
          password: hashedPassword,
          role: account.role,
          isActive: account.isActive,
          loginAttempts: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        });

        console.log(`✅ Created ${account.role} account: ${account.username} (${account.email})`);
        console.log(`   User ID: ${result.insertedId}`);
        console.log(`   Password: ${account.password}`);
        console.log('');

      } catch (error) {
        console.error(`❌ Error creating account ${account.username}:`, error.message);
      }
    }

    console.log('🎉 Account creation completed!');
    console.log('\n📋 Account Summary:');
    console.log('==================');
    
    // Tampilkan semua akun yang berhasil dibuat
    const allUsers = await usersCollection.find({}, { projection: { password: 0 } }).toArray();
    
    allUsers.forEach(user => {
      console.log(`${(user.role || 'user').toUpperCase()}: ${user.username} (${user.email})`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Jalankan script
createAccounts();
