import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import readline from 'readline';

// Database connection
const uri = 'mongodb+srv://crud_db_user:bahaya12@cluster0.v9xd2pt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

const client = new MongoClient(uri, {
  tls: true,
  tlsAllowInvalidCertificates: true,
  serverSelectionTimeoutMS: 5000
});

// Setup readline untuk input user
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function registerUser() {
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db('Cluster0');
    const usersCollection = db.collection('users');

    console.log('\n📝 User Registration Form');
    console.log('==========================');

    // Input data user
    const firstName = await askQuestion('First Name: ');
    const lastName = await askQuestion('Last Name (optional): ');
    const jenisKelamin = await askQuestion('Jenis Kelamin (Laki-laki/Perempuan): ');
    const username = await askQuestion('Username: ');
    const noTelepon = await askQuestion('No Telepon: ');
    const email = await askQuestion('Email: ');
    const password = await askQuestion('Password: ');
    const role = await askQuestion('Role (user/admin): ');

    // Validasi input
    if (!firstName || !jenisKelamin || !username || !noTelepon || !email || !password) {
      console.log('❌ Semua field wajib diisi!');
      return;
    }

    if (!['Laki-laki', 'Perempuan'].includes(jenisKelamin)) {
      console.log('❌ Jenis kelamin harus "Laki-laki" atau "Perempuan"');
      return;
    }

    if (!['user', 'admin'].includes(role)) {
      console.log('❌ Role harus "user" atau "admin"');
      return;
    }

    // Validasi email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('❌ Format email tidak valid');
      return;
    }

    // Validasi password minimal 6 karakter
    if (password.length < 6) {
      console.log('❌ Password minimal 6 karakter');
      return;
    }

    // Cek apakah username atau email sudah ada
    const existingUser = await usersCollection.findOne({
      $or: [{ username }, { email }]
    });

    if (existingUser) {
      console.log('❌ Username atau Email sudah digunakan');
      return;
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Buat user baru
    const result = await usersCollection.insertOne({
      firstName,
      lastName: lastName || '',
      jenisKelamin,
      username,
      noTelepon,
      email,
      password: hashedPassword,
      role: role || 'user',
      isActive: true,
      loginAttempts: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('\n✅ User berhasil didaftarkan!');
    console.log('=============================');
    console.log(`User ID: ${result.insertedId}`);
    console.log(`Username: ${username}`);
    console.log(`Email: ${email}`);
    console.log(`Role: ${role}`);
    console.log(`Password: ${password}`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    rl.close();
    await client.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Jalankan script
registerUser();
