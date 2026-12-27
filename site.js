var TEXT = {
  en: { login: 'Login', logout: 'Logout', user: 'Username', pass: 'Password', home: '🏠 Home', dash: '📊 Dashboard', add: '➕ Add record', post: '📣 Posts',
    hero: 'Welcome to Fana Stationery', sub: 'Stationery, copy, print, scan and more.', noPosts: 'No news yet.',
    periods: ['Today', '7 days', '30 days', '90 days', 'Year'], income: 'Income', expense: 'Expenses', net: 'Left', fayda: '🪪 Fayda (name quantity)', faydaCount: 'Fayda', faydaMoney: 'Fayda income',
    chart: 'Income and expenses', top: 'Best sellers', money: 'Money sent to owner', records: 'Records', search: 'Search…', pending: 'Not sent yet', none: 'No data yet.', tap: 'Tap a bar to see numbers.',
    date: 'Date', sale: '🛒 Sales (name quantity total)', service: '🖨️ Services (name quantity total)', expenses: '💸 Expenses (description amount)', next: 'Next ➡️', save: '✅ Save', change: '⬅️ Change',
    newPost: 'New post', title: 'Title', text: 'Information', photo: 'Photo', publish: '📣 Post it', myPosts: 'My posts', sure: 'Delete this?', done: '✅ Done', wait: '⏳ Please wait…', other: 'አማ' },
  am: { login: 'ግባ', logout: 'ውጣ', user: 'የተጠቃሚ ስም', pass: 'የይለፍ ቃል', home: '🏠 መነሻ', dash: '📊 ዳሽቦርድ', add: '➕ መዝገብ ጨምር', post: '📣 ማስታወቂያ',
    hero: 'እንኳን ወደ ፋና ስቴሽነሪ በደህና መጡ', sub: 'የጽሕፈት መሳሪያ፣ ኮፒ፣ ህትመት፣ ስካን እና ሌሎችም።', noPosts: 'ገና ምንም ማስታወቂያ የለም።',
    periods: ['ዛሬ', '7 ቀን', '30 ቀን', '90 ቀን', 'ዓመት'], income: 'ገቢ', expense: 'ወጪ', net: 'ቀሪ', fayda: '🪪 ፋይዳ (ስም ብዛት)', faydaCount: 'ፋይዳ', faydaMoney: 'የፋይዳ ገቢ',
    chart: 'ገቢ እና ወጪ', top: 'በብዛት የተሸጡ', money: 'ለባለቤት የተላከ', records: 'መዝገብ', search: 'ፈልግ…', pending: 'ገና ያልተላከ', none: 'ገና መረጃ የለም።', tap: 'ቁጥሩን ለማየት ባሩን ይንኩ።',
    date: 'ቀን', sale: '🛒 ሽያጭ (ስም ብዛት ጠቅላላ-ዋጋ)', service: '🖨️ አገልግሎት (ስም ብዛት ጠቅላላ-ዋጋ)', expenses: '💸 ወጪ (ዝርዝር መጠን)', next: 'ቀጣይ ➡️', save: '✅ መዝግብ', change: '⬅️ ቀይር',
    newPost: 'አዲስ ማስታወቂያ', title: 'ርዕስ', text: 'መረጃ', photo: 'ፎቶ', publish: '📣 ለጥፍ', myPosts: 'የለጠፍኳቸው', sure: 'ይሰረዝ?', done: '✅ ተከናውኗል', wait: '⏳ ይጠብቁ…', other: 'EN' }
};
var DAYS = [1, 7, 30, 90, 365];
var token = '', role = '', lang = 'am', period = 1, view = 'home', data = null, posts = [], ask = 0, requestId = '';

function $(id) { return document.getElementById(id); }
function T() { return TEXT[lang]; }
function store(key, value) {
  try {
    var box = key === 't' || key === 'r' ? sessionStorage : localStorage;
    if (value === undefined) return box.getItem(key) || '';
    box.setItem(key, value);
  } catch (e) { return ''; }
}
function el(tag, text, cls) {
  var x = document.createElement(tag);
  if (text !== undefined) x.textContent = text;
  if (cls) x.className = cls;
  return x;
}
function show(id, on) { $(id).classList.toggle('hide', !on); }
function money(n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function say(text) { $('msg').textContent = text || ''; }

function call(body) {
  if (!window.API || window.API.indexOf('https://script.google.com/') !== 0) return Promise.reject(new Error('config.js is not ready.'));
  body.web = true;
  body.lang = lang;
  if (token) body.token = token;
  return fetch(window.API + '?app=1', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json(); })
    .then(function (r) {
      if (r.expired) leave();
      if (r.error) throw new Error(r.error);
      return r;
    });
}
function fail(e) { say('⚠️ ' + (e.message === 'Failed to fetch' ? 'No connection. ኢንተርኔት የለም።' : e.message)); }

// run one request from a button, so it cannot be tapped twice
function act(button, body, then) {
  say(T().wait);
  $(button).disabled = true;
  call(body).then(function (r) { say(''); then(r); }).catch(fail).then(function () { $(button).disabled = false; });
}

function texts() {
  document.documentElement.lang = lang;
  [].forEach.call(document.querySelectorAll('[data-t]'), function (x) { x.textContent = T()[x.getAttribute('data-t')]; });
  [].forEach.call(document.querySelectorAll('[data-p]'), function (x) { x.placeholder = T()[x.getAttribute('data-p')]; });
  $('langBtn').textContent = T().other;
  $('loginBtn').textContent = token ? '🚪 ' + T().logout : T().login;
  $('enter').textContent = T().login;
  $('user').placeholder = T().user;
  $('pass').placeholder = T().pass;
  $('search').placeholder = T().search;
  $('heroTitle').textContent = T().hero;
  $('heroText').textContent = T().sub;
}

function go(name) {
  view = name;
  say('');
  ['home', 'login', 'dash', 'add', 'posts', 'edit', 'pay', 'fix', 'messages', 'more'].forEach(function (v) { show('v_' + v, v === name); });
  var list = !token ? [] : role === 'employee' ? ['home', 'dash', 'add', 'pay', 'fix', 'messages', 'posts', 'more']
    : ['home', 'dash', 'messages', 'more'];
  $('tabs').textContent = '';
  list.forEach(function (v) {
    var b = el('button', T()[v === 'posts' ? 'post' : v] + (v === 'messages' && data && data.unread ? ' (' + data.unread + ')' : ''), v === name ? 'on' : '');
    b.onclick = function () { go(v); };
    $('tabs').appendChild(b);
  });
  show('tabs', !!list.length);
  if (name === 'home' || name === 'posts') loadPosts();
  if (name === 'dash' && data) draw();
  if (name === 'dash') load();
  if (name === 'add') { show('form', true); show('preview', false); if (!data) load(); else quick(); }
  if (open_[name]) open_[name]();
}

// ---------- Home page ----------
function postCard(p) {
  var card = el('article', undefined, 'card post'), body = el('div');
  if (p.photo) {
    var img = el('img');
    img.referrerPolicy = 'no-referrer';
    img.loading = 'lazy';
    img.alt = p.title;
    img.src = p.photo;
    card.appendChild(img);
  }
  if (p.title) body.appendChild(el('h3', p.title));
  if (p.text) body.appendChild(el('p', p.text));
  body.appendChild(el('small', p.date));
  card.appendChild(body);
  return card;
}

function drawPosts() {
  $('posts').textContent = '';
  posts.forEach(function (p, i) {
    var card = postCard(p);
    card.style.animationDelay = Math.min(i, 8) * 90 + 'ms';
    $('posts').appendChild(card);
  });
  if (!posts.length) $('posts').appendChild(el('div', T().noPosts, 'card'));
  $('myPosts').textContent = '';
  posts.forEach(function (p) {
    var line = row(p.title || p.text.slice(0, 40) || '📷', p.date), b = el('button', '🗑');
    b.onclick = function () {
      if (!confirm(T().sure)) return;
      b.disabled = true;
      call({ action: 'unpost', id: p.id }).then(loadPosts).catch(fail);
    };
    line.appendChild(b);
    $('myPosts').appendChild(line);
  });
  if (!posts.length) $('myPosts').appendChild(el('div', T().noPosts));
}

function loadPosts() {
  drawPosts();
  call({ action: 'home' }).then(function (r) { posts = r.posts; drawPosts(); }).catch(function (e) { fail(e); });
}

// make the photo small before sending it
function smallPhoto(file) {
  return new Promise(function (done, bad) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var scale = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      done(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = function () { bad(new Error('This photo cannot be used. ይህ ፎቶ አይሰራም።')); };
    img.src = url;
  });
}

// ---------- Dashboard ----------
function load() {
  var mine = ++ask;
  if (view === 'dash') say(T().wait);
  var body = { action: 'data', days: DAYS[period] };
  if (period < 0) { body.from = $('from').value; body.to = $('to').value; }
  call(body).then(function (r) {
    if (mine !== ask) return;
    data = r;
    role = r.role;
    say(r.testing && role === 'employee' && view === 'dash' ? T().testing : '');
    $('who').textContent = '👤 ' + r.name;
    ['date', 'from', 'to', 'payFrom', 'payTo', 'oldDate', 'editDate'].forEach(function (id) { $(id).max = r.today; });
    if (!$('date').value) $('date').value = r.today;
    if (view === 'dash') draw();
    if (view === 'add') quick();
  }).catch(fail);
}

function countUp(node, value) {
  var start = Date.now();
  (function step() {
    var p = Math.min(1, (Date.now() - start) / 700);
    node.textContent = money(Math.round(value * (1 - Math.pow(1 - p, 3)) * 100) / 100);
    if (p < 1) setTimeout(step, 30);
  })();
}

function row(left, sub, right) {
  var x = el('div', undefined, 'row'), a = el('span', left);
  if (sub) a.appendChild(el('small', sub));
  x.appendChild(a);
  if (right !== undefined) x.appendChild(el('span', right));
  return x;
}

function chart() {
  var svg = $('chart'), NS = 'http://www.w3.org/2000/svg';
  function rect(x, y, w, h, fill) {
    var r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', h);
    r.style.fill = fill;
    svg.appendChild(r);
    return r;
  }
  svg.textContent = '';
  var list = data.series;
  var max = list.reduce(function (m, s) { return Math.max(m, s.income, s.expense); }, 0) || 1;
  var slot = 600 / list.length, w = Math.max(1, slot * 0.38);
  list.forEach(function (s, i) {
    var info = s.label + ' • ' + T().income + ' ' + money(s.income) + ' • ' + T().expense + ' ' + money(s.expense);
    [['income', 'var(--in)', 0], ['expense', 'var(--out)', 1]].forEach(function (k) {
      var h = s[k[0]] ? Math.max(2, s[k[0]] / max * 170) : 0;
      var r = rect(i * slot + slot * 0.1 + k[2] * w, 185 - h, Math.max(1, w - 1), h, k[1]);
      r.setAttribute('class', 'bar');
      r.setAttribute('rx', Math.min(4, w / 3));
      r.style.animationDelay = (i * 400 / list.length) + 'ms';
    });
    var hit = rect(i * slot, 0, slot, 190, 'transparent');
    hit.onclick = hit.onmouseenter = function () { $('tip').textContent = info; };
  });
  rect(0, 186, 600, 1, 'var(--line)');
  $('tip').textContent = T().tap;
}

function records() {
  var word = $('search').value.toLowerCase(), box = $('records');
  box.textContent = '';
  data.records.filter(function (r) { return (r.name + ' ' + r.date).toLowerCase().indexOf(word) !== -1; })
    .slice(0, 100).forEach(function (r) {
      var line = row(r.icon + ' ' + r.name + (r.qty ? ' × ' + r.qty : ''), r.date, r.amount === null ? '' : money(r.amount));
      if (role === 'employee') {
        var e = el('button', '✏️');
        e.onclick = function () { startEdit(r); };
        line.appendChild(e);
        var b = el('button', '🗑');
        b.onclick = function () {
          if (!confirm(T().sure + ' ' + r.name)) return;
          b.disabled = true;
          call({ action: 'delete', kind: r.kind, id: r.id }).then(load).catch(fail);
        };
        line.appendChild(b);
      }
      box.appendChild(line);
    });
  if (!box.firstChild) box.appendChild(el('div', T().none));
}

function draw() {
  $('periods').textContent = '';
  T().periods.forEach(function (label, i) {
    var b = el('button', label, i === period ? 'on' : '');
    b.onclick = function () { period = i; if (data) draw(); load(); };
    $('periods').appendChild(b);
  });
  $('kpis').textContent = '';
  var cards = [['💰 ' + T().income, data.income], ['💸 ' + T().expense, data.expense], ['✨ ' + T().net, data.income - data.expense], ['🪪 ' + T().faydaCount, data.fayda]];
  if (data.faydaMoney) cards.push(['💎 ' + T().faydaMoney, data.faydaMoney]);
  cards.forEach(function (c, i) {
    var card = el('div', undefined, 'card'), num = el('b');
    card.style.animationDelay = (i * 90) + 'ms';
    card.appendChild(el('small', c[0]));
    card.appendChild(num);
    $('kpis').appendChild(card);
    countUp(num, c[1]);
  });
  chart();
  $('top').textContent = '';
  data.top.forEach(function (x) {
    $('top').appendChild(row(x.name, '', x.qty + ' • ' + money(x.total)));
    var bar = el('div', undefined, 'meter');
    bar.style.width = (data.top[0].qty ? x.qty / data.top[0].qty * 100 : 0) + '%';
    $('top').appendChild(bar);
  });
  if (!data.top.length) $('top').appendChild(el('div', T().none));
  $('money').textContent = '';
  $('money').appendChild(row('⏳ ' + T().pending, '', money(data.pending) + ' ETB'));
  data.payments.forEach(function (p) {
    $('money').appendChild(row('✅ ' + p.method, p.covers + ' • ' + p.number, money(p.amount) + ' ETB'));
  });
  records();
}

// ---------- Add record ----------
function entry(action) {
  return { action: action, rid: requestId, date: $('dateText').value.trim() || $('date').value, sale: $('sale').value, service: $('service').value,
    fayda: $('fayda_in').value, expense: $('expense_in').value };
}

// ---------- Login ----------
function enter(t, r) {
  token = t;
  role = r;
  store('t', t);
  store('r', r);
  texts();
}

function leave() {
  token = ''; role = ''; data = null;
  store('t', ''); store('r', '');
  $('who').textContent = '';
  ['date', 'dateText', 'from', 'to', 'payFrom', 'payTo', 'payNumber', 'oldDate', 'msgText', 'price'].forEach(function (id) { $(id).value = ''; });
  ['oldText', 'issues', 'chat', 'payInfo', 'editOld'].forEach(function (id) { $(id).textContent = ''; });
  show('payBox', false);
  ['kpis', 'chart', 'top', 'money', 'records', 'periods'].forEach(function (id) { $(id).textContent = ''; });
  ['sale', 'service', 'fayda_in', 'expense_in', 'postTitle', 'postText', 'postPhoto'].forEach(function (id) { $(id).value = ''; });
  texts();
  go('home');
}

$('loginBtn').onclick = function () {
  if (!token) return go('login');
  call({ action: 'logout' }).catch(function () {});
  leave();
};
$('enter').onclick = function () {
  act('enter', { action: 'login', username: $('user').value, password: $('pass').value }, function (r) {
    enter(r.token, '');
    $('pass').value = '';
    signedIn();
  });
};
$('pass').onkeydown = function (e) { if (e.key === 'Enter') $('enter').onclick(); };
$('search').oninput = records;
$('langBtn').onclick = function () { lang = lang === 'en' ? 'am' : 'en'; store('lang', lang); texts(); go(view); };
$('themeBtn').onclick = function () { document.body.classList.toggle('light'); store('light', document.body.classList.contains('light') ? '1' : ''); };
$('check').onclick = function () {
  act('check', entry('check'), function (r) {
    requestId = String(Date.now()) + Math.random();
    $('previewText').textContent = r.preview;
    show('form', false);
    show('preview', true);
    scrollTo(0, 0);
  });
};
$('change').onclick = function () { show('form', true); show('preview', false); };
$('save').onclick = function () {
  act('save', entry('save'), function (r) {
    ['sale', 'service', 'fayda_in', 'expense_in'].forEach(function (id) { $(id).value = ''; });
    show('form', true);
    show('preview', false);
    say(r.message);
    scrollTo(0, 0);
  });
};
$('publish').onclick = function () {
  var file = $('postPhoto').files[0];
  $('publish').disabled = true;
  say(T().wait);
  (file ? smallPhoto(file) : Promise.resolve('')).then(function (image) {
    return call({ action: 'post', title: $('postTitle').value, text: $('postText').value, image: image });
  }).then(function () {
    $('postTitle').value = $('postText').value = $('postPhoto').value = '';
    say(T().done);
    loadPosts();
  }).catch(fail).then(function () { $('publish').disabled = false; });
};

function start() {
  lang = store('lang') === 'en' ? 'en' : 'am';
  if (store('light')) document.body.classList.add('light');
  token = store('t');
  role = token ? store('r') : '';
  texts();
  go('home');
  var tg = window.Telegram && window.Telegram.WebApp;
  if (tg && tg.initData) {
    tg.ready();
    tg.expand();
    token = '';
    call({ action: 'tg', initData: tg.initData }).then(function (r) {
      if (!r.token) { texts(); return go('login'); }
      lang = r.lang;
      token = r.token;
      signedIn();
    }).catch(fail);
  } else if (token) {
    load();
  }
}

// after a token arrives: get the role, then open the dashboard
function signedIn() {
  store('t', token);
  say(T().wait);
  call({ action: 'data', days: DAYS[period] }).then(function (d) {
    data = d;
    enter(token, d.role);
    $('who').textContent = '👤 ' + d.name;
    ['date', 'from', 'to', 'payFrom', 'payTo', 'oldDate', 'editDate'].forEach(function (id) { $(id).max = d.today; });
    $('date').value = d.today;
    go('dash');
  }).catch(function (e) {
    // the owner may still be waiting for the records: keep the login, show messages
    if (token) { enter(token, 'owner'); go('home'); } else { go('home'); }
    fail(e);
  });
}
