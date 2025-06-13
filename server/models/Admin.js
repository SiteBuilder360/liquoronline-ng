const mongoose = require('mongoose');
const argon2 = require('argon2');

const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email address']
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'superadmin'],
    default: 'admin'
  },
  resetCode: {
    type: String,
    default: null
  },
  resetCodeExpires: {
    type: Date,
    default: null
  },
  resetRequestRole: {
    type: String,
    enum: ['admin', 'superadmin', null],
    default: null
  },
  twoFactorEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorVerified: {
    type: Boolean,
    default: false
  },
  twoFactorCode: {
    type: String,
    default: null
  },
  twoFactorCodeExpires: {
    type: Date,
    default: null
  },
  // New fields for authenticator app support
  totpSecret: {
    type: String,
    default: null
  },
  totpEnabled: {
    type: Boolean,
    default: false
  },
  twoFactorMethod: {
    type: String,
    enum: ['email', 'authenticator', null],
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Pre-save hook to hash password before saving
adminSchema.pre('save', async function(next) {
  // Only hash the password if it's modified or new
  if (!this.isModified('password')) return next();
  
  try {
    // Using argon2id - balanced approach between argon2i and argon2d
    // It's resistant against both side-channel attacks and GPU cracking attacks
    this.password = await argon2.hash(this.password, {
      type: argon2.argon2id,
      memoryCost: 15 * 1024, // 15MB (expressed in KiB)
      timeCost: 3, // 3 iterations
      parallelism: 2 // 2 threads
    });
    next();
  } catch (error) {
    next(error);
  }
});

// Add method to check if admin is a superadmin
adminSchema.methods.isSuperAdmin = function() {
  return this.role === 'superadmin';
};

// Method to compare provided password with stored hash
adminSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await argon2.verify(this.password, candidatePassword);
  } catch (error) {
    throw new Error('Error verifying password: ' + error.message);
  }
};

const Admin = mongoose.model('Admin', adminSchema);

module.exports = Admin; 