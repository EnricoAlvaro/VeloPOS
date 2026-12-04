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
  .vw-row{display:grid;grid-template-columns:1.4fr 1fr;gap:16px;margin:0}
  .vw-card{background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:20px 22px;min-width:0}
  .vw-card h3{margin:0 0 16px;font:700 17px 'Fraunces',Georgia,serif;color:var(--ink)}
  .vw-bars{display:flex;align-items:flex-end;gap:10px;height:190px;padding-top:18px;
    background:repeating-linear-gradient(to top,transparent 0 46px,#efe9dc 46px 47px)}
  .vw-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;font-size:11px;color:var(--muted);font-weight:600}
  .vw-col b{font-size:10px;color:var(--ink);margin-bottom:4px;white-space:nowrap}
  .vw-bar{width:70%;max-width:40px;min-height:4px;border-radius:8px 8px 3px 3px;background:var(--moss-soft);margin-bottom:8px}
  .vw-col.vw-now{color:var(--pine)}
  .vw-col.vw-now .vw-bar{background:var(--moss)}
  .vw-cat{display:grid;grid-template-columns:70px 1fr 74px;gap:10px;align-items:center;margin:12px 0;font-size:12px}
  .vw-track{background:var(--paper-2);border-radius:999px;height:22px;overflow:hidden}
  .vw-fill{height:100%;min-width:34px;border-radius:999px;color:#fff;font-size:10px;font-weight:700;line-height:22px;padding-left:9px;box-sizing:border-box}
  .vw-name{text-align:right;color:var(--muted);font-weight:600}
  .vw-right{text-align:right;font-weight:700}
  .vw-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:4px;min-height:190px;color:var(--muted)}
  .vw-empty i{width:90px;height:90px;border-radius:50%;border:12px solid var(--paper-2);margin-bottom:8px}
  .vw-empty b{color:var(--ink)}
  .vw-cal{margin-top:16px}
  .vw-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
  .vw-head button{background:var(--paper-2);color:var(--pine);border:0;border-radius:999px;padding:7px 14px;cursor:pointer;font-weight:600}
  .vw-head button:hover{background:var(--moss-soft)}
  .vw-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;font-size:12px}
  .vw-grid > b{color:var(--muted);font-size:11px;padding-bottom:4px}
  .vw-day{padding:10px 0;border-radius:10px;min-height:38px;background:var(--paper);font-weight:600}
  .vw-out{color:#c3bba8;background:transparent}
  .vw-confirmed{background:var(--moss-soft);color:var(--pine)}
  .vw-pending{background:var(--sun-soft);color:#94640f}
  .vw-conflict{background:var(--clay-soft);color:#9b3f27}
  .vw-today{outline:2px solid var(--pine);outline-offset:-2px}
  .vw-legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:14px;font-size:12px;color:var(--muted)}
  .vw-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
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
    const colors = ['#5c8a4a,#7aa865', '#e8a93b,#f0c06a', '#4a86a8,#6fa3c2', '#c4664a,#d98a72', '#6f7c74,#97a39b'];

    el.innerHTML = `<div class="vw-row">
      <div class="vw-card"><h3>Weekly Sales</h3><div class="vw-bars">${days.map((d, i) =>
        `<div class="vw-col${key(d) === key(now) ? ' vw-now' : ''}" title="${peso(totals[i])}"><b>${totals[i] ? peso(totals[i]) : ''}</b><div class="vw-bar" style="height:${totals[i] / max * 75}%"></div>${d.toLocaleDateString('en-US', { weekday: 'short' })}</div>`).join('')}</div></div>
      <div class="vw-card"><h3>Sales by Category (this week)</h3>${Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([name, v], i) => {
        const pct = sum ? Math.round(v / sum * 100) : 0;
        return `<div class="vw-cat"><span class="vw-name">${esc(name)}</span><div class="vw-track"><div class="vw-fill" style="width:${pct}%;background:linear-gradient(90deg,${colors[i % 5]})">${pct}%</div></div><span class="vw-right">${peso(v)}</span></div>`;
      }).join('') || '<div class="vw-empty"><i></i><b>No sales yet</b><span>Drinks, food and snacks will show here.</span></div>'}</div></div>`;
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

    el.innerHTML = `<div class="vw-card vw-cal"><h3>Campground Reservation Calendar</h3>
      <div class="vw-head"><button type="button" data-step="-1">‹ Prev</button>
      <strong>${month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</strong>
      <button type="button" data-step="1">Next ›</button></div>
      <div class="vw-grid">${grid}</div>
      <div class="vw-legend"><span><i style="background:var(--moss-soft);border:1px solid #c9dbb9"></i>Confirmed</span>
      <span><i style="background:var(--clay-soft);border:1px solid #e9c3b6"></i>Occupied / conflict</span>
      <span><i style="background:var(--sun-soft);border:1px solid #f0d9a6"></i>Pending</span></div></div>`;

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
