import mongoose from 'mongoose';

// Definisi schema untuk User (untuk autentikasi login)
const UserSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },   // wajib isi
    lastName: { type: String },                    // optional
    jenisKelamin: { 
      type: String, 
      enum: ["Laki-laki", "Perempuan"],  
      required: true
    },
    username: { type: String, required: true, unique: true },  // username unik
    noTelepon: { type: String, required: true },               // wajib isi
    email: { type: String, required: true, unique: true },     // email unik
    password: { type: String, required: true },               // password untuk login
    role: { 
      type: String, 
      enum: ["user", "admin"], 
      default: "user" 
    },                                                         // role user
    isActive: { type: Boolean, default: true },               // status aktif user
    lastLogin: { type: Date },                                // waktu login terakhir
    loginAttempts: { type: Number, default: 0 },              // jumlah percobaan login gagal
    lockUntil: { type: Date }                                 // waktu lock jika terlalu banyak percobaan gagal
  }, 
  { timestamps: true } // otomatis buat field createdAt & updatedAt
);

// Index untuk performa query
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });

// Virtual untuk cek apakah account terkunci
UserSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Method untuk increment login attempts
UserSchema.methods.incLoginAttempts = function() {
  // Jika kita sudah ada lock dan sudah expired, reset attempts
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $unset: { lockUntil: 1 },
      $set: { loginAttempts: 1 }
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  // Jika sudah mencapai max attempts dan belum ada lock, lock account
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // Lock selama 2 jam
  }
  
  return this.updateOne(updates);
};

// Method untuk reset login attempts setelah login berhasil
UserSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $unset: { loginAttempts: 1, lockUntil: 1 },
    $set: { lastLogin: new Date() }
  });
};

// Buat model dari schema
const User = mongoose.model('User', UserSchema);

export default User;
