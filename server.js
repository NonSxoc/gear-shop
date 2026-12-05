require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const path = require('path');
const { loadUser } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(loadUser);
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

mongoose.connect(process.env.MONGO_URI).then(() => {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`http://localhost:${port}`));
}).catch((e) => { console.error('เชื่อมต่อ MongoDB ไม่สำเร็จ:', e.message); process.exit(1); });
