import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên khách hàng là bắt buộc'],
    trim: true,
  },
  contact: {
    type: String,
    trim: true,
    default: '',
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  email: {
    type: String,
    trim: true,
    default: '',
  },
  address: {
    type: String,
    trim: true,
    default: '',
  },
  debt: {
    type: Number,
    default: 0,
  },
}, { timestamps: true });

const Customer = mongoose.model('Customer', customerSchema);
export default Customer;
