const Shop = (() => {
  const keys = { members: 'erina-members', user: 'erina-user', cart: 'erina-cart', orders: 'erina-orders' };
  if (localStorage.getItem('erina-reset') !== '2') {
    localStorage.removeItem(keys.members);
    localStorage.removeItem(keys.user);
    localStorage.removeItem(keys.cart);
    localStorage.setItem('erina-reset', '2');
  }
  const read = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  async function hash(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  function cart() {
    const box = read(keys.cart);
    const next = {};
    if (box && typeof box === 'object' && !Array.isArray(box)) {
      Object.entries(box).forEach(([key, row]) => {
        if (!row || typeof row.hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(row.hex)) return;
        const qty = +row.qty || 0;
        if (qty <= 0 || !row.shade) return;
        next[key] = row;
        row.qty = qty;
      });
    }
    if (JSON.stringify(next) !== JSON.stringify(box || {})) write(keys.cart, next);
    return next;
  }
  function user() {
    const me = read(keys.user);
    if (!me) return null;
    const member = members().find(m => m.userId === me.userId && m.email && m.pass);
    if (!member) { localStorage.removeItem(keys.user); return null; }
    return me;
  }
  function members() {
    const list = read(keys.members) || [];
    const kept = list.filter(m => m && m.email && m.pass && m.userId && m.userId !== m.provider);
    if (kept.length !== list.length) write(keys.members, kept);
    return kept;
  }
  const orders = () => read(keys.orders) || [];
  function orderNo() {
    const now = new Date();
    const day = String(now.getFullYear()) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
    return 'ER-' + day + '-' + String(now.getTime()).slice(-4);
  }
  const count = () => Object.values(cart()).reduce((sum, row) => sum + (+row.qty || 0), 0);
  function paint() {
    members();
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = count(); });
    const slot = document.getElementById('auth-slot');
    if (!slot) return;
    const me = user();
    slot.innerHTML = me
      ? '<a href="mypage.html">마이페이지</a><button type="button" id="logout">로그아웃</button>'
      : '<a href="login.html">로그인</a><a href="signup.html">회원가입</a>';
    const out = document.getElementById('logout');
    if (out) out.onclick = () => { localStorage.removeItem(keys.user); location.href = 'index.html'; };
  }
  function add(item, n) {
    const box = cart();
    const finish = item.finish === '무광' ? '무광' : '유광';
    const key = item.hex + '|' + finish;
    const row = box[key] || { shade: item.shade, ko: item.ko, hex: item.hex, qty: 0, custom: !!item.custom, finish };
    if (item.custom) row.custom = true;
    row.finish = finish;
    row.qty += n;
    box[key] = row;
    write(keys.cart, box);
    paint();
  }
  function setQty(hex, n) {
    const box = cart();
    if (!box[hex]) return;
    if (n <= 0) delete box[hex];
    else box[hex].qty = n;
    write(keys.cart, box);
    paint();
  }
  function safeNext(fallback) {
    const next = new URLSearchParams(location.search).get('next') || fallback;
    return ['index.html', 'cart.html', 'mypage.html', 'checkout.html', 'order.html'].includes(next) ? next : fallback;
  }
  async function signup(profile) {
    const list = members();
    const email = (profile.email || '').trim().toLowerCase();
    const userId = (profile.userId || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '이메일을 확인해 주세요.';
    if (list.some(m => m.email === email || m.userId === email)) return '이미 가입된 이메일입니다.';
    if (userId && userId !== email && list.some(m => m.userId === userId)) return '이미 사용 중인 아이디입니다.';
    const provider = profile.provider === 'naver' || profile.provider === 'kakao' ? profile.provider : '';
    const { pass, hintA, ...rest } = profile;
    const id = userId || email;
    list.push({ id: crypto.randomUUID(), ...rest, provider, email, userId: id, pass: await hash(pass), hintA: hintA ? await hash(hintA) : '', joined: new Date().toISOString() });
    write(keys.members, list);
    write(keys.user, { name: profile.name, email, userId: id });
    return '';
  }
  async function login(userId, pass) {
    const id = userId.trim().toLowerCase();
    const member = members().find(m => m.userId === id || m.email === id);
    if (!member || !member.pass || member.pass !== await hash(pass)) return '아이디 또는 비밀번호가 다릅니다.';
    write(keys.user, { name: member.name, email: member.email || '', userId: member.userId });
    return '';
  }
  function social(provider) {
    const member = members().find(m => m.provider === provider && m.userId && m.userId !== provider && m.email && m.pass);
    if (!member) return false;
    write(keys.user, { name: member.name, email: member.email || '', userId: member.userId });
    return true;
  }
  function checkout() {
    const me = user();
    if (!me) { location.href = 'login.html?next=checkout.html'; return false; }
    location.href = 'checkout.html';
    return false;
  }
  function placeOrder(ship) {
    const lines = Object.values(cart()).filter(row => row.qty > 0);
    if (!lines.length) return '';
    const me = user();
    const member = me ? members().find(m => m.email === me.email) : null;
    const order = {
      id: crypto.randomUUID(),
      no: orderNo(),
      at: new Date().toISOString(),
      status: '결제 확인 전',
      pay: '토스페이먼츠',
      memberId: member ? member.id : '',
      userId: me ? me.userId || '' : '',
      name: ship.name,
      email: ship.email,
      phone: ship.phone,
      zip: ship.zip,
      addr: ship.addr,
      addr2: ship.addr2,
      memo: ship.memo || '',
      lines: lines.map(row => ({ shade: row.shade, ko: row.ko, hex: row.hex, finish: row.finish || '', qty: row.qty, custom: !!row.custom }))
    };
    const list = orders();
    list.unshift(order);
    write(keys.orders, list);
    write(keys.cart, {});
    sessionStorage.setItem('erina-last-order', order.no);
    return order.no;
  }
  async function saveProfile(next) {
    const me = user();
    if (!me) return '로그인이 필요합니다.';
    const list = members();
    const member = list.find(m => m.email === me.email);
    if (!member) return '회원 정보가 없습니다.';
    member.name = next.name;
    member.phone = next.phone;
    member.news = !!next.news;
    write(keys.members, list);
    write(keys.user, { name: member.name, email: member.email, userId: member.userId });
    return '';
  }
  async function changePass(current, next) {
    const me = user();
    if (!me) return '로그인이 필요합니다.';
    const list = members();
    const member = list.find(m => m.email === me.email);
    if (!member || member.pass !== await hash(current)) return '현재 비밀번호가 다릅니다.';
    member.pass = await hash(next);
    write(keys.members, list);
    return '';
  }
  document.addEventListener('DOMContentLoaded', paint);
  return { cart, user, members, orders, add, setQty, signup, login, social, checkout, placeOrder, saveProfile, changePass, paint, safeNext };
})();
