// Employee and owner tools: edit, payment, fix issues, old sheet, messages, settings
(function () {
  var words = {
    en: { pay: '🏦 Payment', fix: '🛠 Fix', messages: '💬 Messages', more: '⚙️ More', show: 'Show', typeDate: 'Or write the date: 15/4/2019 or 2026-12-24',
      editTitle: '✏️ Change record', line: 'Correct line', newDate: 'Date', payTitle: '🏦 Money sent to owner', fromDate: 'From', toDate: 'To', paidBy: 'Paid by', bankName: 'Bank name', number: 'Transaction number',
      fixTitle: '🛠 Lines the bot could not read', noIssues: '✅ No issues.', fixed: 'Fixed', addDay: '➕ Add', seeOld: '👁 Old sheet', oldTitle: '📒 Old sheet by date',
      write: 'Write your message…', send: 'Send', price: 'Price of one Fayda (0 = none)', backup: '💾 Back up', confirmOwner: '✅ Confirm: owner can see',
      testing: '🧪 Test mode: the owner cannot see the records yet.', botOnly: 'Only in the Telegram bot: import old sheet, reset all data, change username or password.', total: 'Total: ' },
    am: { pay: '🏦 ክፍያ', fix: '🛠 አስተካክል', messages: '💬 መልዕክት', more: '⚙️ ተጨማሪ', show: 'አሳይ', typeDate: 'ወይም ቀኑን ይጻፉ፦ 15/4/2019',
      editTitle: '✏️ መዝገብ ቀይር', line: 'ትክክለኛው መስመር', newDate: 'ቀን', payTitle: '🏦 ለባለቤት የተላከ ገንዘብ', fromDate: 'ከ', toDate: 'እስከ', paidBy: 'የከፈሉበት', bankName: 'የባንክ ስም', number: 'የግብይት ቁጥር',
      fixTitle: '🛠 ቦቱ ያላነበባቸው መስመሮች', noIssues: '✅ ችግር የለም።', fixed: 'ተስተካክሏል', addDay: '➕ ጨምር', seeOld: '👁 ድሮው ሺት', oldTitle: '📒 ድሮው ሺት በቀን',
      write: 'መልዕክትዎን ይጻፉ…', send: 'ላክ', price: 'የአንድ ፋይዳ ዋጋ (0 = የለም)', backup: '💾 ባክአፕ', confirmOwner: '✅ አረጋግጥ፦ ባለቤት ይይ',
      testing: '🧪 የሙከራ ሁኔታ፦ ባለቤቱ መዝገቡን ገና አያይም።', botOnly: 'በቴሌግራም ቦቱ ብቻ፦ የድሮ ሺት ማስገባት፣ ሁሉንም ማጽዳት፣ ስም ወይም የይለፍ ቃል መቀየር።', total: 'ድምር፦ ' }
  };
  Object.keys(words).forEach(function (l) { Object.keys(words[l]).forEach(function (k) { TEXT[l][k] = words[l][k]; }); });
})();

var editing = null;

// ---------- Quick names and live totals on the Add page ----------
function quick() {
  if (!data) return;
  [['sale', 'sale', 'sale'], ['service', 'service', 'service'], ['expense', 'expense', 'expense_in']].forEach(function (x) {
    var count = {}, box = $('q_' + x[1]);
    data.records.forEach(function (r) { if (r.kind === x[0]) count[r.name] = (count[r.name] || 0) + 1; });
    box.textContent = '';
    Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 6).forEach(function (name) {
      var b = el('button', name);
      b.onclick = function () {
        var area = $(x[2]);
        area.value = area.value.replace(/\s*$/, '') + (area.value.trim() ? '\n' : '') + name + ' ';
        area.focus();
      };
      box.appendChild(b);
    });
  });
}
[['sale', 'sale'], ['service', 'service'], ['expense_in', 'expense']].forEach(function (x) {
  $(x[0]).oninput = function () {
    var sum = $(x[0]).value.split('\n').reduce(function (total, line) {
      var words = line.split('#')[0].trim().split(/\s+/);
      var n = words.length > 1 ? Number(words[words.length - 1].replace(/,/g, '')) : 0;
      return total + (n > 0 ? n : 0);
    }, 0);
    $('s_' + x[1]).textContent = sum ? T().total + money(sum) + ' ETB' : '';
  };
});

// ---------- Edit ----------
function startEdit(r) {
  editing = r;
  go('edit');
  $('editOld').textContent = r.icon + ' ' + r.name + (r.qty ? ' × ' + r.qty : '') + (r.amount === null ? '' : ' = ' + r.amount) + '\n' + r.date;
  $('editLine').value = r.name + (r.kind === 'expense' ? ' ' + r.amount : r.kind === 'fayda' ? ' ' + r.qty : ' ' + r.qty + ' ' + r.amount);
  $('editDate').value = r.day;
}
$('editBack').onclick = function () { go('dash'); };
$('editSave').onclick = function () {
  act('editSave', { action: 'edit', kind: editing.kind, id: editing.id, line: $('editLine').value, date: $('editDate').value }, function (r) {
    data = null;
    go('dash');
    say(r.message);
  });
};

// ---------- Payment ----------
function payRange() { return { from: $('payFrom').value, to: $('payTo').value }; }
$('payCheck').onclick = function () {
  var body = payRange();
  body.action = 'payInfo';
  show('payBox', false);
  act('payCheck', body, function (r) {
    $('payInfo').innerHTML = r.html;
    show('payForm', r.canPay);
    show('payBox', true);
  });
};
$('payFrom').onchange = $('payTo').onchange = function () { show('payBox', false); };
$('payMethod').onchange = function () {
  show('bankBox', $('payMethod').value === 'Bank');
  show('numberBox', $('payMethod').value !== 'Cash');
};
$('paySave').onclick = function () {
  var body = payRange();
  body.action = 'pay';
  body.method = $('payMethod').value;
  body.bank = $('payBank').value;
  body.number = $('payNumber').value;
  act('paySave', body, function (r) {
    $('payNumber').value = '';
    show('payBox', false);
    data = null;
    say(r.message);
  });
};

// ---------- Fix issues and old sheet ----------
function showOld(date) {
  $('oldDate').value = date;
  $('oldText').textContent = T().wait;
  call({ action: 'old', date: date }).then(function (r) {
    $('oldText').innerHTML = r.html;
    $('oldText').scrollIntoView({ behavior: 'smooth' });
  }).catch(function (e) { $('oldText').textContent = ''; fail(e); });
}
function loadIssues() {
  $('issues').textContent = T().wait;
  call({ action: 'issues' }).then(function (r) {
    var box = $('issues');
    box.textContent = '';
    if (!r.issues.length) box.appendChild(el('div', T().noIssues));
    r.issues.forEach(function (x) {
      var item = el('div', undefined, 'row'), text = el('span', x.label + ' • ' + x.field), buttons = el('div', undefined, 'chips quick');
      text.appendChild(el('small', x.text));
      text.appendChild(buttons);
      var add = function (label, fn) { var b = el('button', label); b.onclick = fn; buttons.appendChild(b); };
      if (x.date) {
        add(T().seeOld, function () { showOld(x.date); });
        add(T().addDay, function () { go('add'); $('date').value = x.date; $('dateText').value = ''; });
      }
      add('✅ ' + T().fixed, function () { call({ action: 'issueDone', id: x.id }).then(loadIssues).catch(fail); });
      item.appendChild(text);
      box.appendChild(item);
    });
  }).catch(function (e) { $('issues').textContent = ''; fail(e); });
}
$('oldShow').onclick = function () { showOld($('oldDate').value); };

// ---------- Messages ----------
function loadMessages() {
  call({ action: 'messages' }).then(function (r) {
    var box = $('chat');
    box.textContent = '';
    r.list.slice().reverse().forEach(function (m) {
      var b = el('div', undefined, 'card bubble' + (m.mine ? ' mine' : ''));
      b.appendChild(el('small', (m.fresh ? '🆕 ' : '') + '👤 ' + m.name + ' • ' + m.about));
      b.appendChild(el('div', m.text));
      b.appendChild(el('small', m.time));
      box.appendChild(b);
    });
    if (data) data.unread = 0;
  }).catch(fail);
}
$('msgSend').onclick = function () {
  act('msgSend', { action: 'send', text: $('msgText').value }, function () {
    $('msgText').value = '';
    loadMessages();
  });
};

// ---------- More ----------
function loadMore() {
  show('priceCard', role === 'owner');
  show('toolCard', role === 'employee');
  if (role === 'owner') call({ action: 'settings' }).then(function (r) { $('price').value = r.price; }).catch(fail);
}
$('priceSave').onclick = function () {
  act('priceSave', { action: 'setPrice', price: $('price').value }, function (r) { data = null; say(r.message); });
};
$('backup').onclick = function () {
  act('backup', { action: 'backup' }, function (r) { say(r.message); });
};
$('publishData').onclick = function () {
  if (!confirm(T().confirmOwner + '?')) return;
  act('publishData', { action: 'publish' }, function (r) { say(r.message); });
};

// ---------- Dashboard: your own dates ----------
$('showRange').onclick = function () {
  if (!$('from').value || !$('to').value) return;
  period = -1;
  if (data) draw();
  load();
};

var open_ = { fix: loadIssues, messages: loadMessages, more: loadMore };
start();
