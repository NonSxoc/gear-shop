// รัน: npm run seed  (ล้าง products แล้วเพิ่มสินค้า 32 ชิ้น + สร้างบัญชี admin)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Product } = require('./models');
 const fs = require('fs');
const path = require('path');

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const imageFor = (name) => {
  const slug = slugify(name);
  const ext = ['.webp', '.jpg', '.jpeg', '.png', '.svg'].find((e) =>
    fs.existsSync(path.join(__dirname, 'public', 'images', 'products', slug + e)));
  return ext ? `/images/products/${slug}${ext}` : undefined;
};

const data = {
  'เมาส์': [['Logitech G Pro X Superlight 2','Logitech',5290],['Razer DeathAdder V3','Razer',2490],['Razer Viper V3 Pro','Razer',5190],['Zowie EC2-CW','BenQ',3990],['Pulsar X2V2','Pulsar',2790],['Glorious Model O 2','Glorious',2590],['Logitech G304','Logitech',1090],['SteelSeries Aerox 3','SteelSeries',1790]],
  'คีย์บอร์ด': [['Keychron Q1 Pro','Keychron',6990],['Wooting 60HE','Wooting',6490],['Razer Huntsman V3 Pro TKL','Razer',8490],['Logitech G Pro X TKL','Logitech',6290],['SteelSeries Apex Pro Mini','SteelSeries',6990],['Akko 5075B Plus','Akko',3190],['Ducky One 3 TKL','Ducky',3390],['Redragon K552 Kumara','Redragon',1090]],
  'หูฟัง': [['HyperX Cloud III','HyperX',3190],['Logitech G Pro X 2','Logitech',7190],['SteelSeries Arctis Nova 7','SteelSeries',6290],['Razer BlackShark V2 Pro','Razer',6490],['Corsair HS80','Corsair',3990],['Razer Kraken V4 X','Razer',1990],['HyperX Cloud Stinger 2','HyperX',1490],['Audio-Technica ATH-M50x','Audio-Technica',4590]],
  'เมาส์แพดและอุปกรณ์เสริม': [['Artisan Hien Mid XL','Artisan',2290],['Zowie G-SR-SE','BenQ',1290],['SteelSeries QcK Heavy XXL','SteelSeries',1490],['Razer Gigantus V2 XXL','Razer',990],['Glorious Mouse Bungee','Glorious',690],['Logitech G640','Logitech',1190],['Lizard Skins Mouse Grip','Lizard Skins',450],['Corsair MM300 Pro','Corsair',990]],
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  const docs = [];
  let i = 1;
  for (const [category, list] of Object.entries(data))
    for (const [name, brand, price] of list)
      docs.push({
        name, brand, price, category,
      imageUrl: imageFor(name),
       description: `${name} จาก ${brand} คุณภาพดี เหมาะสำหรับเกมเมอร์สายแข่งขัน`,
        stock: 5 + (i++ % 20),
        specs: { brand, warranty: '1 ปี' },
      });
  await Product.insertMany(docs);
  console.log(`เพิ่มสินค้า ${docs.length} รายการ`);

  const { ADMIN_USERNAME: u = 'admin', ADMIN_PASSWORD: p = 'admin1234' } = process.env;
  await User.deleteOne({ username: u });
  await User.create({ username: u, passwordHash: await bcrypt.hash(p, 10), role: 'admin' });
  console.log(`สร้าง admin: ${u}`);
  await mongoose.disconnect();
})();
