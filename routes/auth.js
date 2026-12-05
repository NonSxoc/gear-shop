const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

function setToken(res, user) {
  const token = jwt.sign({ id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 864e5 });
}

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password || password.length < 6)
    return res.status(400).json({ error: 'ต้องกรอก username และรหัสผ่านอย่างน้อย 6 ตัว' });
  if (await User.findOne({ username })) return res.status(409).json({ error: 'username นี้ถูกใช้แล้ว' });
  // role ถูกกำหนดเป็น customer เสมอ ไม่รับค่าจาก client
  const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 10), role: 'customer' });
  setToken(res, user);
  res.status(201).json({ username: user.username, role: user.role });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash)))
    return res.status(401).json({ error: 'username หรือรหัสผ่านไม่ถูกต้อง' });
  setToken(res, user);
  res.json({ username: user.username, role: user.role });
});

router.post('/logout', (_req, res) => { res.clearCookie('token'); res.json({ ok: true }); });

router.get('/me', (req, res) =>
  res.json(req.user ? { username: req.user.username, role: req.user.role } : null));

module.exports = router;
