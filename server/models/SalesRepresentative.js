const mongoose = require('mongoose');
const argon2 = require('argon2');

const salesRepresentativeSchema = new mongoose.Schema({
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
  resetCode: {
    type: String,
    default: null
  },
  resetCodeExpires: {
    type: Date,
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
salesRepresentativeSchema.pre('save', async function(next) {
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

// Method to compare provided password with stored hash
salesRepresentativeSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await argon2.verify(this.password, candidatePassword);
  } catch (error) {
    throw new Error('Error verifying password: ' + error.message);
  }
};

const SalesRepresentative = mongoose.model('SalesRepresentative', salesRepresentativeSchema);

module.exports = SalesRepresentative; 