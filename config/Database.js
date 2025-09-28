import { MongoClient } from 'mongodb';

const uri = 'mongodb+srv://crud_db_user:bahaya12@cluster0.v9xd2pt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

const client = new MongoClient(uri, {
  tls: true,
  tlsAllowInvalidCertificates: true, // abaikan error cert Atlas kalau SSL bermasalah
  serverSelectionTimeoutMS: 5000     // timeout lebih cepat
});

let db;

export const connectDB = async () => {
  try {
    await client.connect();
    console.log('✅ MongoDB Connected');
    db = client.db('Cluster0'); // <- pakai nama database, bukan nama user
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

export const getDB = () => {
  if (!db) {
    throw new Error('Database not connected. Please call connectDB() first.');
  }
  return db;
};
