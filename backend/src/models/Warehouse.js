import mongoose from 'mongoose';

const warehouseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên kho là bắt buộc'],
    trim: true,
    unique: true,
  },
  location: {
    type: String,
    trim: true,
    default: '',
  },
}, { timestamps: true });

const Warehouse = mongoose.model('Warehouse', warehouseSchema);
export default Warehouse;
