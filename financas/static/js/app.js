// Finanças 50-30-20 — versão estática (GitHub Pages).
// Os dados ficam só no navegador, em localStorage. Nada sai daqui.

var STORAGE_KEY = 'financas-50-30-20-v1';

var CATEGORIES = [
  { id: 'necessidades', name: 'Necessidades', pct: 0.5, daily: true },
  { id: 'desejos', name: 'Desejos', pct: 0.3, daily: true },
  { id: 'poupanca', name: 'Poupança', pct: 0.2, daily: false }
];

var state = load();
var view = currentMonth(); // { year, month } month 1-12

function currentMonth() {
  var now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

function monthKey(y, m) {
  return y + '-' + String(m).padStart(2, '0');
}

function load() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.incomes && Array.isArray(parsed.entries)) return parsed;
    }
  } catch (e) { /* começa vazio */ }
  return { incomes: {}, entries: [] };
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function fmt(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Aceita "2.100,00", "2100,00", "2100.00" e "2100".
function parseMoney(text) {
  if (!text) return NaN;
  var t = String(text).trim().replace(/[R$\s]/g, '');
  if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
  return Number(t);
}

function incomeFor(y, m) {
  // Renda do mês; se não houver, herda a do mês anterior mais recente.
  var key = monthKey(y, m);
  if (state.incomes[key] != null) return state.incomes[key];
  var keys = Object.keys(state.incomes).filter(function (k) { return k < key; }).sort();
  return keys.length ? state.incomes[keys[keys.length - 1]] : 0;
}

function entriesFor(y, m, catId) {
  var prefix = monthKey(y, m) + '-';
  return state.entries.filter(function (e) {
    return e.date.indexOf(prefix) === 0 && (!catId || e.category === catId);
  });
}

function el(id) { return document.getElementById(id); }

function showMsg(id, text, kind) {
  var node = el(id);
  node.textContent = text;
  node.className = 'msg' + (kind ? ' ' + kind : '');
}

function render() {
  var y = view.year, m = view.month;
  var names = ['janeiro','fevereiro','março','abril','maio','junho','julho',
               'agosto','setembro','outubro','novembro','dezembro'];
  el('monthLabel').textContent = names[m - 1] + ' de ' + y;

  var income = incomeFor(y, m);
  if (document.activeElement !== el('income')) {
    el('income').value = income ? String(income).replace('.', ',') : '';
  }

  var now = new Date();
  var isCurrent = y === now.getFullYear() && m === now.getMonth() + 1;
  var todayDay = isCurrent ? now.getDate() : daysInMonth(y, m);

  var todayTotal = 0;
  var html = '';

  CATEGORIES.forEach(function (cat) {
    var budget = income * cat.pct;
    var entries = entriesFor(y, m, cat.id);
    var spent = entries.reduce(function (s, e) { return s + e.amount; }, 0);
    var pctUsed = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;

    html += '<section class="card"><div class="cat-head"><h2>' +
      cat.name + ' (' + Math.round(cat.pct * 100) + '%)</h2>';

    if (cat.daily) {
      var cap = dailyCap(budget, y, m);
      var available = income > 0 ? availableOnDay(cap, entries, todayDay) : 0;
      if (isCurrent) todayTotal += available;
      html += '<span class="cat-avail' + (available < 0 ? ' negative' : '') + '">' +
        fmt(available) + '</span></div>';
      html += '<div class="cat-lines">' +
        'Ainda pode gastar hoje: <strong>' + fmt(available) + '</strong><br>' +
        'Teto diário: ' + fmt(cap) + ' (orçamento de ' + fmt(budget) +
        ' ÷ ' + daysInMonth(y, m) + ' dias)<br>' +
        'Gasto no mês: ' + fmt(spent) + ' · Saldo do mês: ' + fmt(budget - spent);
      if (available < 0) {
        var days = daysToRelease(cap, available);
        html += '<br><span class="negative">Você está devendo ' + fmt(-available) +
          ' para o teto diário. Sem gastar, libera em ' + days +
          (days === 1 ? ' dia.' : ' dias.') + '</span>';
      }
      html += '</div>';
    } else {
      html += '<span class="cat-avail">' + fmt(budget - spent) + '</span></div>';
      html += '<div class="cat-lines">' +
        'Meta do mês: ' + fmt(budget) + '<br>' +
        'Já guardado: ' + fmt(spent) + ' · Falta: ' + fmt(Math.max(0, budget - spent)) +
        '</div>';
    }

    html += '<div class="bar"><div class="' + (spent > budget && budget > 0 ? 'over' : '') +
      '" style="width:' + pctUsed + '%"></div></div></section>';
  });

  el('categories').innerHTML = html;
  el('todayTotal').textContent = income > 0 ? fmt(todayTotal) : '—';
  el('todayTotal').className = todayTotal < 0 ? 'negative' : '';
  el('todayNote').textContent = income > 0
    ? (isCurrent ? 'Teto diário de hoje, já descontando sobra e dívida dos dias anteriores.'
                 : 'Você está vendo outro mês; o valor de hoje vale para o mês atual.')
    : 'Informe sua renda líquida para começar.';

  renderHistory(y, m);
}

function renderHistory(y, m) {
  var entries = entriesFor(y, m).slice().sort(function (a, b) {
    return a.date < b.date ? 1 : -1;
  });
  el('historyEmpty').style.display = entries.length ? 'none' : '';
  el('history').innerHTML = entries.map(function (e) {
    var cat = CATEGORIES.filter(function (c) { return c.id === e.category; })[0];
    var d = e.date.slice(8, 10) + '/' + e.date.slice(5, 7) + '/' + e.date.slice(0, 4);
    return '<li><div>' + escapeHtml(e.description) +
      '<small>' + d + ' · ' + (cat ? cat.name : e.category) + '</small></div>' +
      '<strong>' + fmt(e.amount) + '</strong>' +
      '<button type="button" class="del" data-id="' + e.id + '">Excluir</button></li>';
  }).join('');

  Array.prototype.forEach.call(document.querySelectorAll('#history .del'), function (btn) {
    btn.addEventListener('click', function () {
      if (!confirm('Excluir este lançamento?')) return;
      state.entries = state.entries.filter(function (e) { return e.id !== btn.dataset.id; });
      try { save(); } catch (err) {
        showMsg('formMsg', 'Não consegui salvar a exclusão neste navegador. Tente de novo.', 'error');
        return;
      }
      render();
    });
  });
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

el('prevMonth').addEventListener('click', function () {
  view.month -= 1;
  if (view.month < 1) { view.month = 12; view.year -= 1; }
  render();
});
el('nextMonth').addEventListener('click', function () {
  view.month += 1;
  if (view.month > 12) { view.month = 1; view.year += 1; }
  render();
});

el('saveIncome').addEventListener('click', function () {
  var value = parseMoney(el('income').value);
  if (!isFinite(value) || value <= 0) {
    showMsg('incomeMsg', 'Informe uma renda válida, maior que zero. Ex.: 2.100,00', 'error');
    return;
  }
  state.incomes[monthKey(view.year, view.month)] = value;
  try { save(); } catch (err) {
    showMsg('incomeMsg', 'Não consegui salvar neste navegador. Verifique se o armazenamento está liberado e tente de novo.', 'error');
    return;
  }
  showMsg('incomeMsg', 'Renda salva: ' + fmt(value) + '.', 'ok');
  render();
});

el('entryForm').addEventListener('submit', function (event) {
  event.preventDefault();
  var amount = parseMoney(el('amount').value);
  var description = el('description').value.trim();
  var category = el('category').value;
  var date = el('date').value;

  if (!isFinite(amount) || amount <= 0) {
    showMsg('formMsg', 'Informe um valor válido, maior que zero. Ex.: 35,90', 'error');
    el('amount').focus();
    return;
  }
  if (description.length < 2) {
    showMsg('formMsg', 'Escreva uma descrição curta do gasto. Ex.: mercado', 'error');
    el('description').focus();
    return;
  }
  if (!date) {
    showMsg('formMsg', 'Escolha a data do gasto.', 'error');
    el('date').focus();
    return;
  }

  var btn = el('submitEntry');
  btn.disabled = true;
  btn.textContent = 'Registrando…';

  state.entries.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    date: date,
    description: description,
    amount: Math.round(amount * 100) / 100,
    category: category
  });

  try {
    save();
  } catch (err) {
    state.entries.pop();
    btn.disabled = false;
    btn.textContent = 'Registrar gasto';
    showMsg('formMsg', 'Não consegui salvar neste navegador. O que você digitou continua aqui — toque em Registrar gasto para tentar de novo.', 'error');
    return;
  }

  btn.disabled = false;
  btn.textContent = 'Registrar gasto';
  el('amount').value = '';
  el('description').value = '';
  showMsg('formMsg', 'Gasto registrado: ' + fmt(amount) + ' em ' + description + '.', 'ok');
  render();
});

// Data de hoje pré-preenchida no formulário.
(function () {
  var now = new Date();
  el('date').value = now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0');
  render();
})();
