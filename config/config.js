// Konfigurasi aplikasi
export const config = {
  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // Server Configuration
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  
  // CORS Configuration
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  
  // Database Configuration
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://crud_db_user:bahaya12@cluster0.v9xd2pt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'
};
