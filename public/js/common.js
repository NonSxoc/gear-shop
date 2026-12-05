async function api(url, opt = {}) {
  const r = await fetch(url, { method: opt.method || 'GET', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' }, body: opt.body ? JSON.stringify(opt.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'เกิดข้อผิดพลาด');
  return d;
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const baht = (n) => '฿' + Number(n).toLocaleString('th-TH');
const Cart = {
  get: () => JSON.parse(localStorage.getItem('cart') || '[]'),
  set(c) { localStorage.setItem('cart', JSON.stringify(c)); updateCartCount(); },
  add(id) { const c = this.get(); const f = c.find((x) => x.productId === id); f ? f.qty++ : c.push({ productId: id, qty: 1 }); this.set(c); },
  clear() { localStorage.removeItem('cart'); updateCartCount(); },
};
function updateCartCount() {
  const count = Cart.get().reduce((n, item) => n + Number(item.qty || 0), 0);
  const el = document.getElementById('cart-count');
  if (el) el.textContent = count;
}
async function renderNav() {
  const me = await api('/api/auth/me');
  const links = ['<a class="brand" href="/"><span class="brand-mark">G</span>GEAR<span style="color:#8b5cf6">//</span>UP</a>',
    '<a href="/">สินค้า</a>', '<a class="nav-pill" href="/cart.html">ตะกร้า <span id="cart-count">0</span></a>'];
  if (me?.role === 'admin') links.push('<a href="/admin.html">จัดการสินค้า</a>');
  links.push(me ? `<span class="nav-user">${esc(me.username)} · ${me.role === 'admin' ? 'ADMIN' : 'CUSTOMER'}</span><a href="#" id="logout">ออกจากระบบ</a>` : '<a href="/login.html">เข้าสู่ระบบ</a>');
  document.getElementById('nav').innerHTML = links.join('');
  updateCartCount();
  document.getElementById('logout')?.addEventListener('click', async (e) => {
    e.preventDefault(); await api('/api/auth/logout', { method: 'POST' }); location.href = '/';
  });
  return me;
}
