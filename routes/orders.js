const router = require('express').Router();
const { Product, Order } = require('../models');
const { requireLogin, requireAdmin } = require('../middleware/auth');

// body: { items: [{ productId, qty }], address }
// ราคา/ชื่อ ดึงจาก DB เอง ไม่เชื่อค่าที่ client ส่งมา
router.post('/', requireLogin, async (req, res) => {
  const { items, address } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'ตะกร้าว่าง' });

  const reserved = [];
  try {
    const lines = [];
    for (const it of items) {
      const qty = Math.max(1, parseInt(it.qty, 10) || 1);
      // ตัดสต็อกแบบ atomic: สำเร็จก็ต่อเมื่อ stock พอ
      const p = await Product.findOneAndUpdate(
        { _id: it.productId, stock: { $gte: qty } }, { $inc: { stock: -qty } }, { new: true });
      if (!p) throw new Error('สินค้าบางรายการหมดหรือไม่พบ');
      reserved.push({ id: p._id, qty });
      lines.push({ productId: p._id, name: p.name, price: p.price, qty });
    }
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const order = await Order.create({ userId: req.user.id, items: lines, total, address });
    res.status(201).json(order);
  } catch (e) {
    for (const r of reserved) await Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } }); // คืนสต็อก
    res.status(400).json({ error: e.message });
  }
});

router.get('/mine', requireLogin, async (req, res) =>
  res.json(await Order.find({ userId: req.user.id }).sort({ createdAt: -1 })));

router.get('/', requireLogin, requireAdmin, async (_req, res) =>
  res.json(await Order.find().populate('userId', 'username').sort({ createdAt: -1 })));

router.put('/:id/status', requireLogin, requireAdmin, async (req, res) => {
  const o = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
  o ? res.json(o) : res.status(404).json({ error: 'ไม่พบคำสั่งซื้อ' });
});

module.exports = router;
