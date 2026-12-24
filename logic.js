// Lógica do teto diário — Finanças 50-30-20
// Regra: o "ainda pode gastar hoje" nasce do teto diário e acumula
// sobra E dívida dia a dia, contando a partir do primeiro lançamento
// do mês na categoria.
//   teto R$ 50, gastou R$ 25 no dia 1  -> dia 2 pode gastar R$ 75
//   teto R$ 50, gastou R$ 100 no dia 1 -> dia 1 fica -R$ 50,
//     dia 2 pode gastar R$ 0 (o teto paga a dívida) e dia 3 volta a R$ 50.

function daysInMonth(year, month) {
  // month: 1-12
  return new Date(year, month, 0).getDate();
}

function dailyCap(monthlyBudget, year, month) {
  return monthlyBudget / daysInMonth(year, month);
}

// entries: [{ date: 'YYYY-MM-DD', amount: number }] já filtrados
// para a categoria e para o mês. todayDay: dia do mês (1-31).
// Retorna quanto ainda pode gastar no dia `todayDay`.
function availableOnDay(cap, entries, todayDay) {
  if (!entries || entries.length === 0) return cap;
  var firstDay = Math.min.apply(
    null,
    entries.map(function (e) { return Number(e.date.slice(8, 10)); })
  );
  var spent = entries
    .filter(function (e) { return Number(e.date.slice(8, 10)) <= todayDay; })
    .reduce(function (sum, e) { return sum + e.amount; }, 0);
  var daysCounted = Math.max(1, todayDay - firstDay + 1);
  return cap * daysCounted - spent;
}

// Se o saldo de hoje está negativo, em quantos dias o teto diário
// paga a dívida e volta a liberar gasto (sem gastar nada até lá).
function daysToRelease(cap, available) {
  if (available >= 0 || cap <= 0) return 0;
  return Math.ceil(-available / cap);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { daysInMonth, dailyCap, availableOnDay, daysToRelease };
}
