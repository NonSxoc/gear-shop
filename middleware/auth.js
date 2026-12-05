const jwt = require('jsonwebtoken');

// อ่าน token จาก httpOnly cookie แล้วใส่ req.user
function loadUser(req, _res, next) {
  const token = req.cookies.token;
  if (token) {
    try { req.user = jwt.verify(token, process.env.JWT_SECRET); } catch { /* token เสีย = ถือว่าไม่ได้ login */ }
  }
  next();
}
const requireLogin = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: 'กรุณาเข้าสู่ระบบ' });

// ตรวจสิทธิ์ที่ server เสมอ (การซ่อนปุ่มใน frontend ไม่ถือว่าป้องกันจริง)
const requireAdmin = (req, res, next) =>
  req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'เฉพาะผู้ดูแลระบบ' });

module.exports = { loadUser, requireLogin, requireAdmin };
