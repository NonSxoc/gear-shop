// อัปเดต imageUrl แยกตามชื่อสินค้า โดยไม่ลบ/สร้างสินค้าใหม่
// วางภาพจริงใน public/images/products ด้วยชื่อไฟล์ slug ของสินค้า
// รองรับ .webp, .jpg, .jpeg, .png และ .svg
require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { Product } = require('./models');

const slugify = (name) => name.toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const extensions = ['.webp', '.jpg', '.jpeg', '.png', '.svg'];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const products = await Product.find({});
    let changed = 0;
    const missing = [];

    for (const product of products) {
      const slug = slugify(product.name);
      const ext = extensions.find((extension) => fs.existsSync(
        path.join(__dirname, 'public', 'images', 'products', slug + extension)
      ));
      if (!ext) { missing.push(product.name); continue; }
      const imageUrl = `/images/products/${slug}${ext}`;
      if (product.imageUrl !== imageUrl) {
        product.imageUrl = imageUrl;
        await product.save();
        changed++;
      }
    }
    console.log(`อัปเดต imageUrl สำเร็จ ${changed} รายการ จากทั้งหมด ${products.length} รายการ`);
    if (missing.length) {
      console.log('ไม่พบไฟล์ภาพสำหรับสินค้าเหล่านี้:');
      missing.forEach((name) => console.log(`- ${name}`));
    }
    console.log('หมายเหตุ: ไฟล์ SVG ที่ให้มาเป็นภาพช่องชั่วคราว ต้องแทนด้วยภาพถ่ายสินค้าจริงจากผู้ผลิต');
  } catch (error) {
    console.error('อัปเดตรูปภาพไม่สำเร็จ:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
