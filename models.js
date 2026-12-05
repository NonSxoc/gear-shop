const mongoose = require('mongoose');
const { Schema } = mongoose;

const User = mongoose.model('User', new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
}, { timestamps: true }));

const Product = mongoose.model('Product', new Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, index: true },
  brand: String,
  imageUrl: String,
  description: String,
  stock: { type: Number, default: 0, min: 0 },
  specs: { type: Map, of: String }, // EMBED: สเปกเป็นส่วนหนึ่งของสินค้า ไม่ต้อง join
}, { timestamps: true }));
Product.schema.index({ name: 'text', brand: 'text' });

const Order = mongoose.model('Order', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // REFERENCE
  items: [{                       // EMBED + SNAPSHOT: เก็บชื่อ/ราคา ณ วันที่ซื้อ
    productId: { type: Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    qty: { type: Number, min: 1 },
  }],
  total: Number,
  address: String,
  status: { type: String, enum: ['pending', 'paid', 'shipped', 'cancelled'], default: 'pending' },
}, { timestamps: true }));

module.exports = { User, Product, Order };
