const router = require('express').Router();
const { Product } = require('../models');
const { requireLogin, requireAdmin } = require('../middleware/auth');

const pick = (b) => ({
  name: b.name, price: Number(b.price), category: b.category, brand: b.brand,
  imageUrl: b.imageUrl, description: b.description, stock: Number(b.stock ?? 0), specs: b.specs,
});

// GET /api/products?q=...&category=...&sort=price_asc
router.get('/', async (req, res) => {
  const { q, category, sort } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (q) filter.name = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  const sorts = { price_asc: { price: 1 }, price_desc: { price: -1 }, newest: { createdAt: -1 } };
  res.json(await Product.find(filter).sort(sorts[sort] || sorts.newest));
});

router.get('/categories', async (_req, res) => res.json(await Product.distinct('category')));

router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id).catch(() => null);
  p ? res.json(p) : res.status(404).json({ error: 'ไม่พบสินค้า' });
});

// ---- Admin only ----
router.post('/', requireLogin, requireAdmin, async (req, res) => {
  try { res.status(201).json(await Product.create(pick(req.body))); }
  catch (e) { res.status(400).json({ error: e.message }); }
});

router.put('/:id', requireLogin, requireAdmin, async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
    p ? res.json(p) : res.status(404).json({ error: 'ไม่พบสินค้า' });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

router.delete('/:id', requireLogin, requireAdmin, async (req, res) => {
  const p = await Product.findByIdAndDelete(req.params.id);
  p ? res.json({ ok: true }) : res.status(404).json({ error: 'ไม่พบสินค้า' });
});

module.exports = router;
