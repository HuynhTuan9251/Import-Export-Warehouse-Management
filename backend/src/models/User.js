import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username là bắt buộc'],
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50,
  },
  passwordHash: {
    type: String,
    required: [true, 'Password là bắt buộc'],
  },
  fullName: {
    type: String,
    required: [true, 'Họ tên là bắt buộc'],
    trim: true,
    maxlength: 100,
  },
  role: {
    type: String,
    enum: ['admin', 'warehouse_staff', 'accountant'],
    default: 'warehouse_staff',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Don't return passwordHash in JSON
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

const User = mongoose.model('User', userSchema);
export default User;
