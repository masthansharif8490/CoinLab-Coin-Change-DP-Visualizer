/* CoinLab – Minimum Coin Change using Dynamic Programming */
const INF = Infinity;
const MAX_TARGET = 500, MAX_COINS = 15;

/* ---------- Core algorithm (pure, testable) ---------- */
function parseInput(coinsStr, targetStr) {
  coinsStr = (coinsStr || '').trim(); targetStr = (targetStr || '').trim();
  if (!coinsStr) return { error: 'Please enter coin denominations (e.g. 1, 2, 5).' };
  if (!targetStr) return { error: 'Please enter a target amount.' };
  const parts = coinsStr.replace(/^\[|\]$/g, '').split(/[,\s]+/).filter(Boolean);
  if (!parts.length) return { error: 'Please enter at least one coin.' };
  for (const p of parts) {
    if (/^-/.test(p)) return { error: 'Coins must be positive. Negative value found: ' + p };
    if (!/^\d+$/.test(p)) return { error: 'Invalid coin "' + p + '". Use whole numbers separated by commas.' };
    if (Number(p) <= 0) return { error: 'Coins must be greater than 0.' };
  }
  if (/^-/.test(targetStr)) return { error: 'Target amount cannot be negative.' };
  if (!/^\d+$/.test(targetStr)) return { error: 'Target amount must be a whole number.' };
  const coins = [...new Set(parts.map(Number))].sort((a, b) => a - b);
  const target = Number(targetStr);
  if (coins.length > MAX_COINS) return { error: 'Please use at most ' + MAX_COINS + ' different coins.' };
  if (target > MAX_TARGET) return { error: 'Target amount is limited to ' + MAX_TARGET + ' for smooth visualization.' };
  return { coins, target, removedDuplicates: parts.length - coins.length };
}

function solve(coins, target) {
  const dp = new Array(target + 1).fill(INF), from = new Array(target + 1).fill(0);
  dp[0] = 0;
  const steps = [];
  const snap = (s) => { s.dp = dp.slice(); s.from = from.slice(); steps.push(s); };
  for (let i = 1; i <= target; i++) {
    let any = false;
    for (const c of coins) {
      if (c > i) continue;
      any = true;
      const prev = dp[i - c], cand = prev === INF ? INF : prev + 1, before = dp[i];
      const updated = cand < dp[i];
      if (updated) { dp[i] = cand; from[i] = c; }
      snap({ i, coin: c, prev, cand, before, cur: dp[i], updated });
    }
    if (!any) snap({ i, coin: null, prev: null, cand: null, before: dp[i], cur: dp[i], updated: false });
  }
  const min = dp[target];
  const used = [];
  if (min !== INF) for (let a = target; a > 0; a -= from[a]) used.push(from[a]);
  used.sort((a, b) => b - a);
  return { dp, from, steps, min, used };
}

if (typeof module !== 'undefined') module.exports = { parseInput, solve };

/* ---------- UI ---------- */
if (typeof document !== 'undefined') (function () {
  const $ = (id) => document.getElementById(id);
  const fmt = (v) => (v === INF || v === null ? '∞' : v);
  let S = null, pos = 0, timer = null; // pos = number of steps applied (0..steps.length)

  const examples = [[[1,2,5],11],[[1,3,4],6],[[2,5,7],27],[[2,4],7]];

  function showError(msg) { const e = $('error'); e.textContent = msg; e.hidden = !msg; }
  function stop() { if (timer) { clearTimeout(timer); timer = null; } $('playBtn').textContent = '▶ Play'; }

  function start() {
    stop();
    const p = parseInput($('coins').value, $('target').value);
    if (p.error) { showError(p.error); $('viz').hidden = true; S = null; return; }
    showError(p.removedDuplicates ? 'Note: ' + p.removedDuplicates + ' duplicate coin(s) removed. Using [' + p.coins.join(', ') + '].' : '');
    if (p.removedDuplicates) $('error').style.cssText = 'background:#4f8cff22;border-color:#4f8cff;color:#bcd2ff';
    else $('error').style.cssText = '';
    S = Object.assign({ coins: p.coins, target: p.target }, solve(p.coins, p.target));
    pos = 0;
    $('viz').hidden = false;
    buildTable(); render();
    $('viz').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function buildTable() {
    let h = '<tr><th>Amount</th>', v = '<tr><th>dp[i]</th>';
    for (let i = 0; i <= S.target; i++) { h += '<td class="idx">' + i + '</td>'; v += '<td id="c' + i + '"></td>'; }
    $('dpTable').innerHTML = h + '</tr>' + v + '</tr>';
  }

  function render() {
    const finished = pos === S.steps.length;
    const st = pos > 0 ? S.steps[pos - 1] : null;
    const dp = st ? st.dp : (() => { const a = new Array(S.target + 1).fill(INF); a[0] = 0; return a; })();
    const maxDone = st ? st.i - 1 : -1; // amounts fully finished
    const finalSet = new Set();
    if (finished && S.min !== INF) for (let a = S.target; a >= 0; a -= (S.from[a] || S.target + 1)) finalSet.add(a);
    for (let i = 0; i <= S.target; i++) {
      const td = $('c' + i); let cls = '';
      if (finished && finalSet.has(i)) cls = 'fin';
      else if (st && i === st.i) cls = st.updated ? 'upd' : 'cur';
      else if (st && st.coin !== null && i === st.i - st.coin) cls = 'cmp';
      else if (i === 0 || i <= maxDone || finished) cls = 'done';
      td.className = cls; td.textContent = fmt(dp[i]);
    }
    if (st && !finished) { const el = $('c' + st.i); el.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    else if (st) { $('c' + S.target).scrollIntoView({ block: 'nearest', inline: 'center' }); }
    stepInfo(st, finished);
    $('prevBtn').disabled = pos === 0; $('nextBtn').disabled = finished;
    $('playBtn').disabled = finished;
    renderResult(finished);
  }

  function stepInfo(st, finished) {
    const t = $('stepText'), d = $('stepInfo');
    if (!st) { t.textContent = 'Base case: dp[0] = 0. All other cells start at ∞. Press Play or Next Step.'; d.innerHTML = ''; return; }
    if (st.coin === null) {
      t.textContent = 'Amount ' + st.i + ': no coin is small enough, so dp[' + st.i + '] stays ∞.';
    } else if (st.prev === INF) {
      t.textContent = 'Amount ' + st.i + ' with coin ' + st.coin + ': dp[' + (st.i - st.coin) + '] is ∞ (unreachable), so this coin cannot be used.';
    } else {
      t.textContent = 'dp[' + st.i + '] = min(' + fmt(st.before) + ', dp[' + (st.i - st.coin) + '] + 1 = ' + st.cand + ') → ' +
        (st.updated ? 'updated to ' + st.cur + ' using coin ' + st.coin + '.' : 'no update, keeps ' + fmt(st.cur) + '.');
    }
    if (finished) t.textContent += ' Table complete!';
    d.innerHTML = '<dt>Current amount</dt><dd>' + st.i + '</dd><dt>Current coin</dt><dd>' + (st.coin ?? '—') +
      '</dd><dt>Previous DP value</dt><dd>' + (st.prev === null ? '—' : fmt(st.prev)) + (st.coin ? ' (dp[' + (st.i - st.coin) + '])' : '') +
      '</dd><dt>Candidate value</dt><dd>' + (st.cand === null ? '—' : fmt(st.cand)) +
      '</dd><dt>Current minimum</dt><dd>' + fmt(st.cur) + '</dd><dt>Updated?</dt><dd>' + (st.updated ? '✅ Yes' : '❌ No') + '</dd>';
  }

  let resultText = '';
  function renderResult(finished) {
    const box = $('result'), btn = $('copyBtn');
    if (!finished) { box.className = 'muted'; box.textContent = 'Run the animation to the end (or press Next) to see the result.'; btn.hidden = true; return; }
    btn.hidden = false; box.className = 'res';
    const head = 'Coins: [' + S.coins.join(', ') + ']\nAmount: ' + S.target + '\n';
    if (S.min === INF) {
      resultText = head + 'Minimum Coins: N/A\nStatus: No solution found';
      box.innerHTML = '<p>Coins: [' + S.coins.join(', ') + ']</p><p>Amount: ' + S.target + '</p><p class="bad"><b>No solution is possible using the given coin denominations.</b></p>';
      return;
    }
    const sum = S.used.reduce((a, b) => a + b, 0);
    resultText = head + 'Minimum Coins: ' + S.min + '\nCoins Used: ' + (S.used.length ? S.used.join(' + ') : 'none') + '\nTotal Value: ' + sum + '\nStatus: Solution Found';
    box.innerHTML = '<p>Coins: [' + S.coins.join(', ') + ']</p><p>Amount: ' + S.target + '</p><p>Minimum Coins: <b>' + S.min +
      '</b></p><p>Coins Used: ' + (S.used.length ? S.used.join(' + ') : 'none (amount is 0)') + '</p><div class="coins">' +
      S.used.map((c) => '<span class="coin">' + c + '</span>').join('') + '</div><p>Total Value: ' + sum +
      '</p><p class="ok"><b>Status: Solution Found</b></p>';
  }

  function delay() { return 1100 - $('speed').value * 100; }
  function tick() {
    timer = null;
    if (!S || pos >= S.steps.length) { stop(); return; }
    pos++; render();
    if (pos < S.steps.length) timer = setTimeout(tick, delay()); else stop();
  }
  function play() {
    if (!S) return start();
    if (timer) { stop(); return; }
    if (pos >= S.steps.length) return;
    $('playBtn').textContent = '⏸ Pause';
    timer = setTimeout(tick, 0);
  }

  $('startBtn').onclick = start;
  $('playBtn').onclick = play;
  $('nextBtn').onclick = () => { if (S && pos < S.steps.length) { stop(); pos++; render(); } };
  $('prevBtn').onclick = () => { if (S && pos > 0) { stop(); pos--; render(); } };
  $('animResetBtn').onclick = () => { if (S) { stop(); pos = 0; render(); } };
  $('resetBtn').onclick = () => { stop(); S = null; pos = 0; $('viz').hidden = true; showError(''); };
  $('clearBtn').onclick = () => { stop(); $('coins').value = ''; $('target').value = ''; S = null; $('viz').hidden = true; showError(''); $('coins').focus(); };
  $('randomBtn').onclick = () => {
    const n = 2 + Math.floor(Math.random() * 3), set = new Set([1 + Math.floor(Math.random() * 3)]);
    while (set.size < n) set.add(2 + Math.floor(Math.random() * 14));
    $('coins').value = [...set].sort((a, b) => a - b).join(', ');
    $('target').value = 5 + Math.floor(Math.random() * 36);
    start();
  };
  document.querySelectorAll('.chip').forEach((b) => b.onclick = () => {
    $('coins').value = b.dataset.c.split(',').join(', '); $('target').value = b.dataset.t; start();
  });
  $('copyBtn').onclick = async () => {
    const b = $('copyBtn');
    try { await navigator.clipboard.writeText(resultText); }
    catch (e) { const t = document.createElement('textarea'); t.value = resultText; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
    b.textContent = 'Copied ✓'; setTimeout(() => (b.textContent = 'Copy Result'), 1500);
  };
  [$('coins'), $('target')].forEach((el) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter') start(); }));
})();
