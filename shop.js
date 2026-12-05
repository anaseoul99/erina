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
    return ['index.html', 'cart.html', 'mypage.html'].includes(next) ? next : fallback;
  }
  async function signup(profile) {
    const list = members();
    const email = (profile.email || '').trim().toLowerCase();
    const userId = (profile.userId || '').trim().toLowerCase();
    if (!/^[a-z0-9]{4,16}$/.test(userId)) return '아이디는 영문 소문자와 숫자 4~16자입니다.';
    if (list.some(m => m.userId === userId)) return '이미 사용 중인 아이디입니다.';
    if (email && list.some(m => m.email === email)) return '이미 가입된 이메일입니다.';
    const provider = profile.provider === 'naver' || profile.provider === 'kakao' ? profile.provider : '';
    const { pass, hintA, ...rest } = profile;
    list.push({ id: crypto.randomUUID(), ...rest, provider, email, userId, pass: await hash(pass), hintA: hintA ? await hash(hintA) : '', joined: new Date().toISOString() });
    write(keys.members, list);
    write(keys.user, { name: profile.name, email, userId });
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
    if (!me) { location.href = 'login.html?next=cart.html'; return false; }
    const lines = Object.values(cart()).filter(row => row.qty > 0);
    if (!lines.length) return false;
    const member = members().find(m => m.email === me.email);
    const list = orders();
    for (const row of lines) {
      list.unshift({ id: crypto.randomUUID(), memberId: member ? member.id : '', userId: me.userId || '', name: me.name, email: me.email || '', shade: row.shade, ko: row.ko, hex: row.hex, finish: row.finish || '', qty: row.qty, at: new Date().toISOString() });
    }
    write(keys.orders, list);
    write(keys.cart, {});
    return true;
  }
  document.addEventListener('DOMContentLoaded', paint);
  return { cart, user, members, orders, add, setQty, signup, login, social, checkout, paint, safeNext };
})();
