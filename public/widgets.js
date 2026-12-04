const ITEM_CATEGORIES = {
  'empanada': 'Snacks'
};

const CATEGORY_WORDS = {
  Snacks: ['fries', 'nachos', 'chips', 'empanada', 'cake', 'cookie', 'bread', 'donut', 'siomai', 'lumpia', 'turon'],
  Food: ['burger', 'pasta', 'salad', 'rice', 'chicken', 'pork', 'beef', 'fish', 'sisig', 'adobo', 'silog', 'tapsilog', 'pizza', 'sandwich', 'noodle', 'pancit', 'spaghetti', 'soup', 'meal'],
  Drinks: ['coffee', 'latte', 'americano', 'cappuccino', 'mocha', 'espresso', 'tea', 'juice', 'shake', 'smoothie', 'frappe', 'soda', 'coke', 'sprite', 'water', 'milk', 'chocolate']
};

function categoryOf(name) {
  const item = String(name).trim().toLowerCase();
  if (ITEM_CATEGORIES[item]) return ITEM_CATEGORIES[item];
  const found = Object.entries(CATEGORY_WORDS).find(([, words]) =>
    words.some(word => new RegExp(`\\b${word}(s|es)?\\b`).test(item)));
  return found ? found[0] : 'Other';
}

(function () {
  const css = `
  .vw-row{display:grid;grid-template-columns:3fr 2fr;gap:16px}
  .vw-card{background:#fff;color:var(--text);border:1px solid var(--border);border-radius:8px;padding:18px;min-width:0}
  .vw-card h3{margin:0 0 14px;font-size:15px;font-weight:700}
  .vw-bars{display:flex;align-items:flex-end;gap:10px;height:180px;border-bottom:1px solid var(--border)}
  .vw-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:11px;color:var(--muted)}
  .vw-col b{font-size:11px;font-weight:600;color:var(--text);margin-bottom:4px;white-space:nowrap}
  .vw-bar{width:60%;max-width:36px;border-radius:3px 3px 0 0;background:#9fbf96}
  .vw-col.vw-now .vw-bar{background:var(--green)}
  .vw-days{display:flex;gap:10px;margin-top:6px}
  .vw-days span{flex:1;text-align:center;font-size:12px;color:var(--muted)}
  .vw-days span.vw-now{color:var(--text);font-weight:700}
  .vw-cat{display:grid;grid-template-columns:70px 1fr 74px;gap:10px;align-items:center;margin:10px 0;font-size:13px}
  .vw-track{background:#efede6;border-radius:3px;height:18px}
  .vw-fill{height:100%;min-width:30px;border-radius:3px;color:#fff;font-size:11px;font-weight:600;line-height:18px;padding-left:6px;box-sizing:border-box}
  .vw-name{text-align:right;color:var(--muted)}
  .vw-right{text-align:right;font-weight:600}
  .vw-empty{color:var(--muted);margin:0}
  .vw-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
  .vw-head button{background:#fff;color:var(--text);border:1px solid var(--border);border-radius:5px;padding:5px 12px;cursor:pointer}
  .vw-head button:hover{background:var(--bg)}
  .vw-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:13px}
  .vw-grid > b{color:var(--muted);font-size:12px;font-weight:600;padding-bottom:4px}
  .vw-day{padding:9px 0;border-radius:4px;border:1px solid #ecE9e0}
  .vw-out{color:#bbb;border-color:transparent}
  .vw-confirmed{background:var(--green-light);color:var(--green);font-weight:600}
  .vw-pending{background:var(--amber-light);color:var(--amber);font-weight:600}
  .vw-conflict{background:var(--red-light);color:var(--red);font-weight:600}
  .vw-today{border:2px solid var(--green)}
  .vw-legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;font-size:12px;color:var(--muted)}
  .vw-legend i{display:inline-block;width:11px;height:11px;border-radius:2px;margin-right:5px;vertical-align:-1px}
  @media (max-width:760px){.vw-row{grid-template-columns:1fr}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const peso = n => '₱' + Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // sales: [{ date:'2026-11-26' or ISO timestamp, category:'Drinks', total:150 }]
  window.renderSalesCharts = function (el, sales) {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    const days = [...Array(7)].map((_, i) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i));
    const dayOf = s => String(s.date).length === 10 ? s.date : key(new Date(s.date));
    const week = sales.filter(s => days.some(d => key(d) === dayOf(s)));
    const totals = days.map(d => week.filter(s => dayOf(s) === key(d)).reduce((a, s) => a + Number(s.total), 0));
    const max = Math.max(...totals, 1);

    const cats = {};
    week.forEach(s => { const c = s.category || 'Other'; cats[c] = (cats[c] || 0) + Number(s.total); });
    const sum = Object.values(cats).reduce((a, b) => a + b, 0);
    const colors = ['#2f5d3a,#2f5d3a', '#c08a2b,#c08a2b', '#3f6f8f,#3f6f8f', '#b23b2e,#b23b2e', '#7a7a72,#7a7a72'];

    el.innerHTML = `<div class="vw-row">
      <div class="vw-card"><h3>Sales this week</h3><div class="vw-bars">${days.map((d, i) =>
        `<div class="vw-col${key(d) === key(now) ? ' vw-now' : ''}" title="${peso(totals[i])}"><b>${totals[i] ? peso(totals[i]) : ''}</b><div class="vw-bar" style="height:${totals[i] / max * 75}%"></div>${d.toLocaleDateString('en-US', { weekday: 'short' })}</div>`).join('')}</div></div>
      <div class="vw-card"><h3>Sales by category (this week)</h3>${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([name, v], i) => {
        const pct = sum ? Math.round(v / sum * 100) : 0;
        return `<div class="vw-cat"><span class="vw-name">${esc(name)}</span><div class="vw-track"><div class="vw-fill" style="width:${pct}%;background:linear-gradient(90deg,${colors[i % 5]})">${pct}%</div></div><span class="vw-right">${peso(v)}</span></div>`;
      }).join('') || '<p class="vw-empty">No sales recorded this week.</p>'}</div></div>`;
  };

  // bookings: [{ date:'2026-11-08', payment:'Paid'|'Partial'|'Unpaid', status:'Confirmed'|'Cancelled' }]
  // capacity: how many bookings one date can hold before it shows red
  window.renderCalendar = function (el, bookings, { capacity = 1, month = new Date() } = {}) {
    const y = month.getFullYear(), m = month.getMonth();
    el.bookings = bookings;
    el.month = month;
    const first = new Date(y, m, 1).getDay();
    const cells = Math.ceil((first + new Date(y, m + 1, 0).getDate()) / 7) * 7;
    let grid = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<b>${d}</b>`).join('');

    for (let i = 0; i < cells; i++) {
      const d = new Date(y, m, 1 - first + i);
      const list = bookings.filter(b => b.date === key(d) && b.status !== 'Cancelled');
      let cls = d.getMonth() !== m ? ' vw-out' : '';
      if (list.length > capacity) cls += ' vw-conflict';
      else if (list.some(b => b.payment === 'Unpaid')) cls += ' vw-pending';
      else if (list.length) cls += ' vw-confirmed';
      if (key(d) === key(new Date())) cls += ' vw-today';
      grid += `<div class="vw-day${cls}" title="${list.length} booking(s)">${d.getDate()}</div>`;
    }

    el.innerHTML = `<div class="vw-card vw-cal"><h3>Reservation calendar</h3>
      <div class="vw-head"><button type="button" data-step="-1">‹ Prev</button>
      <strong>${month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
      <button type="button" data-step="1">Next ›</button></div>
      <div class="vw-grid">${grid}</div>
      <div class="vw-legend"><span><i style="background:var(--green-light)"></i>Confirmed</span>
      <span><i style="background:var(--amber-light)"></i>Pending (unpaid)</span>
      <span><i style="background:var(--red-light)"></i>Fully booked</span></div></div>`;

    el.querySelectorAll('[data-step]').forEach(btn => btn.onclick = () =>
      window.renderCalendar(el, el.bookings || bookings, { capacity, month: new Date(y, m + Number(btn.dataset.step), 1) }));
  };
})();

// ---- Connect to your API ----
(function () {
  const CAPACITY = 1; // bookings per day before a date turns red
  const get = async url => {
    const res = await fetch(url, { credentials: 'same-origin' });
    if (!res.ok) throw new Error(url + ' returned ' + res.status);
    return res.json();
  };

  async function refresh() {
    if (document.getElementById('appPage').classList.contains('hidden')) return;
    try {
      const [sales, bookings] = await Promise.all([get('/api/sales'), get('/api/reservations')]);
      renderSalesCharts(document.getElementById('salesCharts'),
        sales.map(s => ({ date: s.created_at.replace(' ', 'T'), category: categoryOf(s.item_name), total: s.total_amount })));
      const cal = document.getElementById('bookingCalendar');
      renderCalendar(cal,
        bookings.map(b => ({ date: String(b.booking_date).slice(0, 10), payment: b.payment_status, status: b.status })),
        { capacity: CAPACITY, month: cal.month });
    } catch (error) {
      console.error('Widgets could not load:', error);
    }
  }

  // Refresh after sign-in, when changing pages, and when app.js updates the tables
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(refresh, 300); };
  const observer = new MutationObserver(later);
  observer.observe(document.getElementById('appPage'), { attributes: true, attributeFilter: ['class'] });
  ['reservationRows', 'saleRows'].forEach(id => observer.observe(document.getElementById(id), { childList: true }));
  document.querySelectorAll('.nav-button').forEach(b => b.addEventListener('click', later));
  later();
  
})();

// ---- Show booking times in 12-hour format ----
(function () {
  const rows = document.getElementById('reservationRows');
  function to12Hour() {
    rows.querySelectorAll('tr > td:nth-child(2)').forEach(cell => {
      const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const text = node.nodeValue.replace(
          /\b([01]?\d|2[0-3]):([0-5]\d)(?::\d\d)?\b(?!\s*[AP]M)/g,
          (match, h, m) => `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`);
        if (text !== node.nodeValue) node.nodeValue = text;
      }
    });
  }
  new MutationObserver(to12Hour).observe(rows, { childList: true });
  to12Hour();
})();
