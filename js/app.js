/* StandIn: hire a human for anything.
   Plain JavaScript, no build step. Everything you do is saved in this browser (localStorage). */
(function () {
  'use strict';

  const { CATEGORIES, HELPERS, CITIES, AVATARS } = window.STANDIN_DATA;
  const KEY = 'standin.v1';
  const app = document.getElementById('app');
  const $ = (sel, root = document) => root.querySelector(sel);

  let timers = [];          // cleared on every page change
  let navCount = 0;         // in-app page changes, so Back knows if it can go back
  let sortBy = 'top';
  let bookingsTab = 'upcoming';
  let editingListing = false;

  // ---------- saved data ----------
  function fresh() {
    return { profile: { name: '', city: 'all', theme: 'system' }, bookings: [], chats: {}, listing: null, myReviews: {}, seeded: false };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') {
        const base = fresh();
        return { ...base, ...s, profile: { ...base.profile, ...(s.profile || {}) } };
      }
    } catch (e) { /* broken data: start fresh */ }
    return fresh();
  }
  let state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { toast('Could not save on this device.'); }
  }

  // ---------- small helpers ----------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const cat = id => CATEGORIES.find(c => c.id === id) || { id, emoji: '✨', name: 'Service', tile: 'Service', short: 'Service', blurb: '' };
  const shortName = h => h.short || h.name.split(' ')[0];
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const feeFor = sub => Math.max(29, Math.round(sub * 0.08));
  const startOf = b => new Date(`${b.date}T${b.time}`).getTime();
  const fmtTime = ts => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  function fmtWhen(b) {
    const d = new Date(startOf(b));
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + fmtTime(d);
  }
  function statusOf(b) {
    if (b.status === 'cancelled') return 'cancelled';
    return startOf(b) + b.hours * 3600e3 < Date.now() ? 'completed' : 'upcoming';
  }
  const findBooking = id => state.bookings.find(b => b.id === id);

  // ---------- people ----------
  function listingAsHelper() {
    const l = state.listing;
    return {
      id: 'me', mine: true, name: l.name, emoji: l.emoji, color: '#FFE9A8', city: l.city, cats: l.cats, rate: l.rate,
      rating: 0, reviews: 0, jobs: 0, reply: 'New', langs: l.langs, tags: ['New StandIn'], verified: false,
      bio: l.bio, hello: "Hi! This is your own listing, so you're chatting with yourself 😄", reviewsList: [],
    };
  }
  function allHelpers() {
    return state.listing ? [listingAsHelper(), ...HELPERS] : HELPERS.slice();
  }
  const helperById = id => allHelpers().find(h => h.id === id);
  const removedHelper = { id: '', name: 'StandIn (removed)', emoji: '👤', color: '#E6E2F0', cats: [] };
  const inCity = h => state.profile.city === 'all' || h.city === state.profile.city;
  const byTop = (a, b) => (b.rating - a.rating) || (b.reviews - a.reviews);
  const sorter = k => k === 'price' ? (a, b) => a.rate - b.rate : k === 'jobs' ? (a, b) => b.jobs - a.jobs : byTop;

  function makeBooking({ helperId, cat: catId, date, time, hours, where, note }) {
    const h = helperById(helperId);
    const sub = h.rate * hours;
    const fee = feeFor(sub);
    return { id: uid(), helperId, cat: catId, date, time, hours, where, note, rate: h.rate, fee, total: sub + fee, status: 'booked', createdAt: Date.now(), rating: 0, review: '' };
  }

  // One finished booking on first open, so the Past tab and reviews can be tried straight away
  function seed() {
    if (state.seeded) return;
    const d = new Date(Date.now() - 3 * 86400e3);
    const b = makeBooking({ helperId: 'guptaji', cat: 'call', date: ymd(d), time: '11:00', hours: 1, where: 'Bank helpline: card blocked', note: 'Please get me to a real human!' });
    const t = startOf(b);
    state.bookings.push(b);
    state.chats[b.id] = [
      { from: 'them', text: helperById('guptaji').hello, at: t - 3600e3 },
      { from: 'me', text: 'My card is blocked and the helpline keeps looping 😭', at: t - 3500e3 },
      { from: 'them', text: '23 minutes of hold music later: a real human! Calling you now 📞', at: t + 1400e3 },
    ];
    state.seeded = true;
    save();
  }

  // ---------- shared bits of UI ----------
  function helperCard(h) {
    const cats = h.cats.slice(0, 2).map(id => `<span class="tag">${cat(id).emoji} ${esc(cat(id).short)}</span>`).join('') +
      (h.cats.length > 2 ? `<span class="tag">+${h.cats.length - 2}</span>` : '');
    const rating = h.rating ? `<span class="star">★</span> ${h.rating.toFixed(1)} <span class="dim">(${h.reviews})</span>` : '<span class="new">New</span>';
    return `<a class="hcard" href="#/h/${h.id}">
      <span class="avatar" style="--av:${h.color}" aria-hidden="true">${h.emoji}</span>
      <span class="hbody">
        <span class="hname">${esc(h.name)}${h.verified ? '<span class="tick" title="ID verified">✓</span>' : ''}${h.mine ? '<span class="you">You</span>' : ''}</span>
        <span class="hmeta">${rating} · ${esc(h.city)}</span>
        <span class="htags">${cats}</span>
      </span>
      <span class="hprice"><b>${money(h.rate)}</b><small>per hour</small></span>
    </a>`;
  }

  function head(title, sub, backTo, emoji) {
    return `<div class="page-head">
      ${backTo ? `<button class="back" type="button" data-back="${backTo}" aria-label="Back">←</button>` : ''}
      <div class="ph-text">${emoji ? `<span class="ph-emoji" aria-hidden="true">${emoji}</span>` : ''}<h1 class="title">${esc(title)}</h1>${sub ? `<p class="sub">${esc(sub)}</p>` : ''}</div>
    </div>`;
  }

  function emptyCity(what) {
    const city = state.profile.city;
    return `<div class="empty"><div class="e">🏙️</div><p>No one offers ${what} in ${esc(city)} yet.</p>
      <button class="btn sm ghost" type="button" data-allcities>Show all cities</button></div>`;
  }

  const cityOptions = () => `<option value="all">All cities</option>` + CITIES.map(c => `<option value="${c}">${c}</option>`).join('');

  function reviewHtml(r) {
    return `<div class="review"><div class="rv-top"><span class="who">${esc(r.by)}${r.mine ? ' <span class="you">You</span>' : ''}</span>
      <span class="stars" aria-label="${r.stars} out of 5 stars">${stars(r.stars)}</span></div>${r.text ? `<p>${esc(r.text)}</p>` : ''}</div>`;
  }

  // ---------- page: explore ----------
  const ROTATE = ['standing in line', 'a family wedding', 'the PTM', 'your 6 AM walk', 'haggling for you', 'sitting on hold', 'cheering you on'];

  function renderExplore() {
    const name = state.profile.name.trim();
    const city = state.profile.city;
    const top = allHelpers().filter(inCity).sort(byTop).slice(0, 6);
    app.innerHTML = `
      <section class="hero">
        <p class="hello">Hi ${esc(name || 'there')} 👋</p>
        <h1>Hire a human for<br><span class="rotator" id="rot">${ROTATE[0]}</span></h1>
        <label class="search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input id="q" type="search" placeholder="Try “wedding” or “PTM”" autocomplete="off" aria-label="Search StandIns">
        </label>
      </section>
      <div id="results" hidden></div>
      <div id="browse">
        <div class="sec-head"><h2>What do you need?</h2></div>
        <div class="cat-grid">${CATEGORIES.map(c => `<a class="cat" href="#/c/${c.id}"><span class="e" aria-hidden="true">${c.emoji}</span><span class="n">${esc(c.tile)}</span></a>`).join('')}</div>
        <div class="sec-head"><h2>Top rated ${city === 'all' ? 'StandIns' : 'in ' + esc(city)}</h2></div>
        <div class="list">${top.length ? top.map(helperCard).join('') : emptyCity('anything')}</div>
        <a class="promo" href="#/earn"><span class="e" aria-hidden="true">💸</span><span><b>Got free time?</b><br>Become a StandIn and get paid to show up.</span><span class="arrow" aria-hidden="true">→</span></a>
        <p class="fine">Prototype · all StandIns and reviews are sample data.</p>
      </div>`;

    let i = 0;
    const rot = $('#rot');
    timers.push(setInterval(() => {
      rot.classList.add('out');
      setTimeout(() => { i = (i + 1) % ROTATE.length; rot.textContent = ROTATE[i]; rot.classList.remove('out'); }, 250);
    }, 2200));

    const q = $('#q');
    q.addEventListener('input', () => showResults(q.value));
  }

  function showResults(raw) {
    const q = raw.trim().toLowerCase();
    const res = $('#results'), browse = $('#browse');
    if (!q) { res.hidden = true; browse.hidden = false; return; }
    const cats = CATEGORIES.filter(c => `${c.name} ${c.tile} ${c.blurb} ${c.keywords}`.toLowerCase().includes(q));
    const catIds = new Set(cats.map(c => c.id));
    const people = allHelpers().filter(inCity)
      .filter(h => h.cats.some(id => catIds.has(id)) || [h.name, h.nick, h.bio, h.city, ...h.tags].join(' ').toLowerCase().includes(q))
      .sort(byTop);
    const city = state.profile.city;
    res.innerHTML =
      (cats.length ? `<div class="chip-row">${cats.map(c => `<a class="chip-link" href="#/c/${c.id}">${c.emoji} ${esc(c.name)}</a>`).join('')}</div>` : '') +
      `<div class="sec-head"><h2>${plural(people.length, 'StandIn')}${city === 'all' ? '' : ' in ' + esc(city)}</h2></div>` +
      (people.length
        ? `<div class="list">${people.map(helperCard).join('')}</div>`
        : `<div class="empty"><div class="e">🤷</div><p>No one does “${esc(raw.trim())}” yet${city === 'all' ? '' : ' in ' + esc(city)}.</p>${city === 'all' ? '' : '<button class="btn sm ghost" type="button" data-allcities>Search all cities</button>'}</div>`);
    res.hidden = false;
    browse.hidden = true;
  }

  // ---------- page: one category ----------
  function renderCategory(id) {
    const c = CATEGORIES.find(x => x.id === id);
    if (!c) return notFound();
    const city = state.profile.city;
    const list = allHelpers().filter(h => h.cats.includes(id) && inCity(h)).sort(sorter(sortBy));
    app.innerHTML = `
      ${head(c.name, c.blurb, '#/explore', c.emoji)}
      ${c.note ? `<div class="note"><span aria-hidden="true">🛡️</span><span>${esc(c.note)}</span></div>` : ''}
      <div class="toolbar"><span>${plural(list.length, 'StandIn')}${city === 'all' ? '' : ' in ' + esc(city)}</span>
        <select id="sort" class="mini" aria-label="Sort by">
          <option value="top">Top rated</option><option value="price">Lowest price</option><option value="jobs">Most jobs</option>
        </select></div>
      <div class="list">${list.length ? list.map(helperCard).join('') : emptyCity('this')}</div>`;
    const s = $('#sort');
    s.value = sortBy;
    s.addEventListener('change', () => { sortBy = s.value; renderCategory(id); });
  }

  // ---------- page: one StandIn ----------
  function renderHelper(id) {
    const h = helperById(id);
    if (!h) return notFound();
    const mine = (state.myReviews[id] || []).map(r => ({ ...r, mine: true }));
    const reviews = [...mine, ...h.reviewsList];
    app.innerHTML = `
      <div class="page-head slim"><button class="back" type="button" data-back="#/explore" aria-label="Back">←</button></div>
      <section class="pcard">
        <div class="avatar xl" style="--av:${h.color}" aria-hidden="true">${h.emoji}</div>
        <h1>${esc(h.name)}${h.verified ? ' <span class="tick lg" title="ID verified">✓</span>' : ''}</h1>
        ${h.nick ? `<p class="nick">“${esc(h.nick)}”</p>` : ''}
        <p class="sub">📍 ${esc(h.city)} · Speaks ${esc(h.langs.join(', '))}</p>
        <div class="stats">
          <div class="stat"><b>${h.rating ? '★ ' + h.rating.toFixed(1) : 'New'}</b><span>${plural(h.reviews + mine.length, 'review')}</span></div>
          <div class="stat"><b>${h.jobs}</b><span>jobs done</span></div>
          <div class="stat"><b>${esc(h.reply)}</b><span>reply time</span></div>
        </div>
      </section>
      <section class="card"><h2>About</h2><p class="bio">${esc(h.bio)}</p>
        <div class="htags">${h.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></section>
      <section class="card"><h2>Services</h2>${h.cats.map(cid => {
        const c = cat(cid);
        return `<div class="svc-row"><span class="e" aria-hidden="true">${c.emoji}</span>
          <span class="grow"><b>${esc(c.name)}</b><small>${esc(c.blurb)}</small></span>
          ${h.mine ? '' : `<a class="btn sm ghost" href="#/book/${h.id}/${c.id}">Book</a>`}</div>`;
      }).join('')}</section>
      <section class="card"><h2>Reviews</h2>${reviews.length ? reviews.map(reviewHtml).join('') : '<p class="sub">No reviews yet.</p>'}</section>
      <div class="cta-bar">
        <div><b class="price">${money(h.rate)}</b><span class="dim"> / hour</span></div>
        ${h.mine ? '<a class="btn" href="#/earn">Edit your listing</a>' : `<a class="btn" href="#/book/${h.id}">Book ${esc(shortName(h))}</a>`}
      </div>`;
  }

  // ---------- page: booking form ----------
  function renderBook(id, catId) {
    const h = helperById(id);
    if (!h || h.mine) return notFound();
    const tomorrow = new Date(Date.now() + 86400e3);
    app.innerHTML = `
      ${head('Book ' + shortName(h), `${money(h.rate)} per hour · ${h.city}`, '#/h/' + h.id)}
      <form id="bf" class="card form" novalidate autocomplete="off">
        <label class="field"><span>What do you need?</span>
          <select name="cat">${h.cats.map(cid => `<option value="${cid}">${cat(cid).emoji} ${esc(cat(cid).name)}</option>`).join('')}</select></label>
        <div class="note small" id="catnote" hidden></div>
        <div class="row2">
          <label class="field"><span>Date</span><input type="date" name="date" min="${ymd(new Date())}" value="${ymd(tomorrow)}" required></label>
          <label class="field"><span>Start time</span><input type="time" name="time" value="10:00" step="900" required></label>
        </div>
        <div class="field"><span id="hrs-label">How long?</span>
          <div class="stepper" role="group" aria-labelledby="hrs-label">
            <button type="button" data-step="-1" aria-label="Fewer hours">−</button><output id="hrs" aria-live="polite"></output><button type="button" data-step="1" aria-label="More hours">+</button>
          </div></div>
        <label class="field"><span>Where?</span><input name="where" maxlength="120" required></label>
        <label class="field"><span>Anything they should know? <em>(optional)</em></span><textarea name="note" maxlength="400"></textarea></label>
        <p class="err" id="berr" role="alert"></p>
      </form>
      <section class="card summary" id="sum" aria-live="polite"></section>
      <button class="btn block big" type="submit" form="bf" id="bsubmit">Confirm booking</button>
      <p class="fine">Demo app: no money is charged. You'd pay your StandIn after the job.</p>`;

    const f = $('#bf');
    const el = f.elements;
    let hours = 2;
    if (h.cats.includes(catId)) el.cat.value = catId;

    function update() {
      const c = cat(el.cat.value);
      el.where.placeholder = c.where || '';
      el.note.placeholder = c.notePh || 'e.g. Call me when you get there';
      const n = $('#catnote');
      n.hidden = !c.note;
      n.textContent = c.note ? '🛡️ ' + c.note : '';
      $('#hrs').textContent = hours === 1 ? '1 hr' : hours + ' hrs';
      const sub = h.rate * hours, fee = feeFor(sub);
      $('#sum').innerHTML = `
        <div class="line"><span>${money(h.rate)} × ${hours === 1 ? '1 hour' : hours + ' hours'}</span><span>${money(sub)}</span></div>
        <div class="line"><span>Service fee</span><span>${money(fee)}</span></div>
        <div class="line total"><span>Total</span><span>${money(sub + fee)}</span></div>`;
      $('#bsubmit').textContent = `Confirm booking · ${money(sub + fee)}`;
    }

    el.cat.addEventListener('change', update);
    f.addEventListener('click', e => {
      const b = e.target.closest('[data-step]');
      if (!b) return;
      hours = Math.min(12, Math.max(1, hours + Number(b.dataset.step)));
      update();
    });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('#berr');
      err.textContent = '';
      const date = el.date.value, time = el.time.value, where = el.where.value.trim();
      if (!date || !time) { err.textContent = 'Pick a date and a start time.'; return; }
      if (new Date(`${date}T${time}`).getTime() < Date.now() + 30 * 60e3) {
        err.textContent = 'Pick a start time at least 30 minutes from now.';
        el.time.focus();
        return;
      }
      if (where.length < 3) { err.textContent = 'Tell your StandIn where to go.'; el.where.focus(); return; }
      const b = makeBooking({ helperId: h.id, cat: el.cat.value, date, time, hours, where, note: el.note.value.trim() });
      state.bookings.push(b);
      state.chats[b.id] = [{ from: 'them', text: h.hello, at: Date.now() }];
      save();
      confetti();
      toast(`Booked! ${shortName(h)} will be there 🎉`);
      bookingsTab = 'upcoming';
      location.hash = '#/bookings';
    });
    update();
  }

  // ---------- page: bookings ----------
  function renderBookings() {
    const up = state.bookings.filter(b => statusOf(b) === 'upcoming').sort((a, b) => startOf(a) - startOf(b));
    const past = state.bookings.filter(b => statusOf(b) !== 'upcoming').sort((a, b) => startOf(b) - startOf(a));
    const list = bookingsTab === 'upcoming' ? up : past;
    app.innerHTML = `
      ${head('Bookings')}
      <div class="seg" role="tablist" aria-label="Which bookings">
        <button type="button" role="tab" aria-selected="${bookingsTab === 'upcoming'}" data-seg="upcoming">Upcoming${up.length ? ` (${up.length})` : ''}</button>
        <button type="button" role="tab" aria-selected="${bookingsTab === 'past'}" data-seg="past">Past${past.length ? ` (${past.length})` : ''}</button>
      </div>
      <div class="list" id="blist">${list.length ? list.map(bookingCard).join('') : emptyBookings()}</div>`;
    $('.seg').addEventListener('click', e => {
      const t = e.target.closest('[data-seg]');
      if (t) { bookingsTab = t.dataset.seg; renderBookings(); }
    });
    $('#blist').addEventListener('click', onBookingAction);
    $('#blist').addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.classList.contains('rate-text')) e.target.nextElementSibling.click();
    });
  }

  function emptyBookings() {
    return bookingsTab === 'upcoming'
      ? '<div class="empty"><div class="e">🗓️</div><p>Nothing booked yet.<br>Someone out there is ready to stand in for you.</p><a class="btn" href="#/explore">Find a StandIn</a></div>'
      : '<div class="empty"><div class="e">🕰️</div><p>Finished and cancelled bookings show up here.</p></div>';
  }

  function bookingCard(b) {
    const h = helperById(b.helperId) || removedHelper;
    const c = cat(b.cat);
    const st = statusOf(b);
    const label = { upcoming: 'Upcoming', completed: 'Done', cancelled: 'Cancelled' }[st];
    const again = h.id && !h.mine ? `<a class="btn sm" href="#/book/${h.id}/${b.cat}">Book again</a>` : '';
    let actions = '';
    if (st === 'upcoming') actions = `<a class="btn sm ghost" href="#/chat/${b.id}">💬 Chat</a><button class="btn sm danger" type="button" data-cancel="${b.id}">Cancel</button>`;
    else if (st === 'completed') actions = `<a class="btn sm ghost" href="#/chat/${b.id}">💬 Chat</a>${again}`;
    else actions = again;
    let rate = '';
    if (st === 'completed') rate = b.rating ? `<div class="rated">You rated it <span>${stars(b.rating)}</span></div>` : rateBox(b);
    return `<article class="card bcard">
      <div class="bhead"><span class="avatar sm" style="--av:${h.color}" aria-hidden="true">${h.emoji}</span>
        <div class="grow"><b>${esc(h.name)}</b><small>${c.emoji} ${esc(c.name)}</small></div>
        <span class="pill ${st}">${label}</span></div>
      <div class="bmeta"><div>📅 ${fmtWhen(b)} · ${b.hours === 1 ? '1 hr' : b.hours + ' hrs'}</div><div>📍 ${esc(b.where)}</div>${b.note ? `<div>📝 ${esc(b.note)}</div>` : ''}</div>
      <div class="bfoot"><b>${money(b.total)}</b><div class="actions">${actions}</div></div>
      ${rate}
    </article>`;
  }

  function rateBox(b) {
    return `<div class="rate" data-rate="${b.id}"><span>How was it?</span>
      <div class="star-row">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="star-btn" data-star="${n}" aria-label="${plural(n, 'star')}">★</button>`).join('')}</div>
      <div class="rate-more" hidden><input class="rate-text" maxlength="200" placeholder="Say something nice (optional)" aria-label="Your review"><button class="btn sm" type="button" data-post="${b.id}">Post</button></div>
    </div>`;
  }

  function onBookingAction(e) {
    const cancelBtn = e.target.closest('[data-cancel]');
    if (cancelBtn) {
      const b = findBooking(cancelBtn.dataset.cancel);
      const h = helperById(b.helperId);
      if (confirm(`Cancel your booking with ${h ? shortName(h) : 'this StandIn'}?`)) {
        b.status = 'cancelled';
        save();
        toast('Booking cancelled');
        renderBookings();
        updateBadge();
      }
      return;
    }
    const starBtn = e.target.closest('[data-star]');
    if (starBtn) {
      const box = starBtn.closest('[data-rate]');
      const n = Number(starBtn.dataset.star);
      box.dataset.val = n;
      box.querySelectorAll('.star-btn').forEach((s, i) => s.classList.toggle('on', i < n));
      box.querySelector('.rate-more').hidden = false;
      box.querySelector('.rate-text').focus();
      return;
    }
    const postBtn = e.target.closest('[data-post]');
    if (postBtn) {
      const box = postBtn.closest('[data-rate]');
      const n = Number(box.dataset.val) || 0;
      if (!n) return;
      const b = findBooking(postBtn.dataset.post);
      const text = box.querySelector('.rate-text').value.trim();
      b.rating = n;
      b.review = text;
      (state.myReviews[b.helperId] = state.myReviews[b.helperId] || []).unshift({ by: state.profile.name.trim() || 'You', stars: n, text });
      save();
      toast('Thanks! Review posted ⭐');
      renderBookings();
    }
  }

  // ---------- page: chat ----------
  const REPLIES = ['Got it 👍', 'Perfect, noted!', 'No problem at all. Leave it to me.', "I'll message you when I'm 10 minutes away.", "Haha, I've handled worse. See you there!", 'Sure! Anything else I should know?'];

  function renderChat(id) {
    const b = findBooking(id);
    if (!b) return notFound();
    const h = helperById(b.helperId) || removedHelper;
    const msgs = state.chats[id] || (state.chats[id] = []);
    const closed = statusOf(b) === 'cancelled' || !h.id;
    app.innerHTML = `
      <div class="page-head chat-head">
        <button class="back" type="button" data-back="#/bookings" aria-label="Back">←</button>
        <span class="avatar sm" style="--av:${h.color}" aria-hidden="true">${h.emoji}</span>
        <div class="ph-text"><b>${esc(h.name)}</b><small>${cat(b.cat).emoji} ${fmtWhen(b)}</small></div>
      </div>
      <div class="msgs" id="msgs" aria-live="polite"></div>
      <form class="composer" id="cf" autocomplete="off"><div class="composer-inner">
        <input id="ct" maxlength="300" aria-label="Message" placeholder="${closed ? 'This booking was cancelled' : 'Message ' + esc(shortName(h)) + '…'}" ${closed ? 'disabled' : ''}>
        <button class="btn" ${closed ? 'disabled' : ''} aria-label="Send">➤</button>
      </div></form>`;

    const box = $('#msgs');
    const draw = () => {
      box.innerHTML = msgs.map(m => `<div class="msg ${m.from === 'me' ? 'me' : 'them'}">${esc(m.text)}<time>${fmtTime(m.at)}</time></div>`).join('');
      window.scrollTo(0, document.body.scrollHeight);
    };
    draw();

    $('#cf').addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#ct');
      const text = input.value.trim();
      if (!text || closed) return;
      msgs.push({ from: 'me', text, at: Date.now() });
      save();
      input.value = '';
      draw();
      timers.push(setTimeout(() => {
        const typing = document.createElement('div');
        typing.className = 'msg them typing';
        typing.innerHTML = '<i></i><i></i><i></i>';
        box.appendChild(typing);
        window.scrollTo(0, document.body.scrollHeight);
      }, 400));
      timers.push(setTimeout(() => {
        const n = msgs.filter(m => m.from === 'them').length;
        msgs.push({ from: 'them', text: REPLIES[n % REPLIES.length], at: Date.now() });
        save();
        draw();
      }, 1700));
    });
  }

  // ---------- page: earn (become a StandIn) ----------
  function renderEarn() {
    const l = state.listing;
    if (l && !editingListing) {
      app.innerHTML = `
        ${head("You're a StandIn 🎉", 'Your listing shows up in Explore and search.')}
        <div class="list">${helperCard(listingAsHelper())}</div>
        <div class="row2 gap-top" style="margin-top:12px">
          <button class="btn ghost" type="button" id="edit">Edit listing</button>
          <button class="btn danger" type="button" id="remove">Remove listing</button>
        </div>
        ${rulesCard()}`;
      $('#edit').addEventListener('click', () => { editingListing = true; renderEarn(); });
      $('#remove').addEventListener('click', () => {
        if (!confirm('Remove your StandIn listing?')) return;
        state.listing = null;
        save();
        toast('Listing removed');
        renderEarn();
      });
      return;
    }

    const cityNow = l?.city || (state.profile.city !== 'all' ? state.profile.city : CITIES[0]);
    const emojiNow = l?.emoji || AVATARS[0];
    app.innerHTML = `
      ${l ? head('Edit your listing', '', '#/earn') : `
      <section class="hero earn">
        <p class="hello">Become a StandIn</p>
        <h1>Get paid to<br>show up.</h1>
        <p>Stand in queues, cheer at matches, be the perfect plus-one. Your price, your hours.</p>
      </section>
      <section class="card calc" style="margin-top:12px">
        <h2>How much could you earn?</h2>
        <label class="range"><span>Jobs per week <b id="cj">4</b></span><input type="range" id="rj" min="1" max="20" value="4"></label>
        <label class="range"><span>Your price per hour <b id="cr">₹250</b></span><input type="range" id="rr" min="100" max="1000" step="10" value="250"></label>
        <p class="calc-out">About <b id="co"></b> a month <small>(2-hour jobs)</small></p>
      </section>`}
      <form id="lf" class="card form" novalidate autocomplete="off">
        <h2>${l ? 'Your details' : 'Create your listing'}</h2>
        <label class="field"><span>Your name</span><input name="name" maxlength="40" required value="${esc(l?.name || state.profile.name)}" placeholder="e.g. Riya"></label>
        <div class="field"><span>Pick an avatar</span><div class="chip-pick">${AVATARS.map(a => `<label class="chip av"><input type="radio" name="emoji" value="${a}" ${a === emojiNow ? 'checked' : ''} aria-label="Avatar ${a}"><span>${a}</span></label>`).join('')}</div></div>
        <label class="field"><span>City</span><select name="city">${CITIES.map(c => `<option ${c === cityNow ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <div class="field"><span>What will you do?</span><div class="chip-pick">${CATEGORIES.map(c => `<label class="chip"><input type="checkbox" name="cats" value="${c.id}" ${l?.cats.includes(c.id) ? 'checked' : ''}><span>${c.emoji} ${esc(c.tile)}</span></label>`).join('')}</div></div>
        <div class="row2">
          <label class="field"><span>Price per hour (₹)</span><input name="rate" type="number" inputmode="numeric" min="49" max="5000" step="1" value="${l?.rate || 199}" required></label>
          <label class="field"><span>Languages</span><input name="langs" maxlength="60" value="${esc(l ? l.langs.join(', ') : 'Hindi, English')}"></label>
        </div>
        <label class="field"><span>About you</span><textarea name="bio" maxlength="300" placeholder="e.g. Very patient, always early, I bring my own folding stool.">${esc(l?.bio || '')}</textarea></label>
        <label class="check"><input type="checkbox" name="agree" ${l ? 'checked' : ''}> <span>I agree to the StandIn rules below.</span></label>
        <p class="err" id="lerr" role="alert"></p>
        <button class="btn block big" type="submit">${l ? 'Save changes' : 'Publish my listing'}</button>
        ${l ? '<button type="button" class="btn block ghost" id="cancel-edit" style="margin-top:8px">Cancel</button>' : ''}
      </form>
      ${rulesCard()}`;

    if (!l) {
      const rj = $('#rj'), rr = $('#rr');
      const calc = () => {
        $('#cj').textContent = rj.value;
        $('#cr').textContent = money(rr.value);
        $('#co').textContent = money(rj.value * 2 * rr.value * 4.3);
      };
      rj.addEventListener('input', calc);
      rr.addEventListener('input', calc);
      calc();
    } else {
      $('#cancel-edit').addEventListener('click', () => { editingListing = false; renderEarn(); });
    }

    const f = $('#lf');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const el = f.elements;
      const err = $('#lerr');
      const name = el.name.value.trim();
      const cats = [...f.querySelectorAll('input[name="cats"]:checked')].map(i => i.value);
      const rate = Math.round(Number(el.rate.value));
      err.textContent = '';
      if (name.length < 2) { err.textContent = 'Add your name.'; el.name.focus(); return; }
      if (!cats.length) { err.textContent = 'Pick at least one thing you will do.'; return; }
      if (!(rate >= 49 && rate <= 5000)) { err.textContent = 'Set a price between ₹49 and ₹5,000 an hour.'; el.rate.focus(); return; }
      if (!el.agree.checked) { err.textContent = 'Please agree to the StandIn rules.'; return; }
      const langs = el.langs.value.split(',').map(s => s.trim()).filter(Boolean);
      const isNew = !state.listing;
      state.listing = {
        name, cats, rate, city: el.city.value,
        emoji: (f.querySelector('input[name="emoji"]:checked') || {}).value || AVATARS[0],
        langs: langs.length ? langs : ['Hindi'],
        bio: el.bio.value.trim() || 'New StandIn, ready to help!',
      };
      if (!state.profile.name) state.profile.name = name;
      editingListing = false;
      save();
      if (isNew) confetti();
      toast(isNew ? 'Your listing is live! 🎉' : 'Listing updated');
      renderEarn();
    });
  }

  function rulesCard() {
    return `<section class="card rules"><h2>StandIn rules</h2><ul>
      <li>💜 Platonic only, always. No romance, no physical contact.</li>
      <li>🚫 Nothing illegal: no fake documents, no exams, no signing for anyone.</li>
      <li>🔐 Never ask for OTPs, PINs or passwords.</li>
      <li>🏫 School visits only with the parent's signed note.</li>
      <li>🪪 ID check before your first job (coming soon).</li>
      <li>🛑 Feel unsafe? Leave, and report it in the app.</li>
    </ul></section>`;
  }

  // ---------- page: profile ----------
  function renderProfile() {
    const p = state.profile;
    const done = state.bookings.filter(b => statusOf(b) === 'completed');
    const spent = done.reduce((s, b) => s + b.total, 0);
    app.innerHTML = `
      ${head('Profile')}
      <section class="card form">
        <label class="field"><span>Your name</span><input id="pname" maxlength="40" placeholder="What should we call you?" value="${esc(p.name)}"></label>
        <label class="field"><span>Your city</span><select id="pcity">${cityOptions()}</select></label>
        <div class="field" style="margin-bottom:0"><span>Theme</span><div class="seg" id="ptheme">${['system', 'light', 'dark'].map(t => `<button type="button" data-theme-opt="${t}" aria-pressed="${p.theme === t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
      </section>
      <section class="card"><div class="stats flat">
        <div class="stat"><b>${state.bookings.length}</b><span>bookings</span></div>
        <div class="stat"><b>${done.length}</b><span>done</span></div>
        <div class="stat"><b>${money(spent)}</b><span>spent</span></div>
      </div></section>
      <section class="card rules"><h2>How StandIn keeps it safe</h2><ul>
        <li>✅ The <span class="tick">✓</span> badge means the StandIn's ID was checked.</li>
        <li>💜 Every booking is platonic. Breaking that gets you banned.</li>
        <li>🔐 StandIns never need your OTPs, PINs or passwords.</li>
        <li>📍 Share your live location during a booking (coming soon).</li>
        <li>🆘 One-tap SOS and 24×7 support (coming soon).</li>
      </ul></section>
      <button class="btn block danger" type="button" id="reset">Reset demo data</button>
      <p class="fine">StandIn v0.1 prototype · all StandIns and reviews are sample data.</p>`;

    const pname = $('#pname');
    pname.addEventListener('input', () => { state.profile.name = pname.value.trim(); save(); });
    const pcity = $('#pcity');
    pcity.value = p.city;
    pcity.addEventListener('change', () => setCity(pcity.value));
    $('#ptheme').addEventListener('click', e => {
      const b = e.target.closest('[data-theme-opt]');
      if (!b) return;
      state.profile.theme = b.dataset.themeOpt;
      save();
      applyTheme();
      document.querySelectorAll('#ptheme button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    });
    $('#reset').addEventListener('click', () => {
      if (!confirm('Delete your bookings, chats, reviews and listing from this device? This cannot be undone.')) return;
      state = fresh();
      seed();
      applyTheme();
      $('#city').value = 'all';
      toast('Demo data reset');
      route();
    });
  }

  function notFound() {
    app.innerHTML = '<div class="empty"><div class="e">🫥</div><p>That page wandered off.</p><a class="btn" href="#/explore">Back to Explore</a></div>';
  }

  // ---------- app chrome ----------
  function setCity(c) {
    state.profile.city = c;
    save();
    $('#city').value = c;
    route();
  }

  function applyTheme() {
    const t = state.profile.theme;
    if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t;
    else delete document.documentElement.dataset.theme;
    const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    $('meta[name="theme-color"]').content = dark ? '#110F1E' : '#F6F4FB';
  }

  function updateBadge() {
    const n = state.bookings.filter(b => statusOf(b) === 'upcoming').length;
    const badge = $('#badge');
    badge.hidden = !n;
    badge.textContent = n;
  }

  function setTab(tab) {
    document.querySelectorAll('.tabbar [data-tab]').forEach(a => {
      const on = a.dataset.tab === tab;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wrap = document.createElement('div');
    wrap.className = 'confetti';
    wrap.setAttribute('aria-hidden', 'true');
    const colors = ['#6D4AFF', '#FFC93C', '#FF6FB5', '#2ED3A0', '#4DA3FF'];
    for (let i = 0; i < 70; i++) {
      const s = document.createElement('i');
      s.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};--x:${Math.round((Math.random() - 0.5) * 160)}px;--r:${Math.round(Math.random() * 720 - 360)}deg;animation-delay:${(Math.random() * 0.4).toFixed(2)}s;animation-duration:${(1.4 + Math.random() * 1.2).toFixed(2)}s`;
      wrap.appendChild(s);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 3300);
  }

  // ---------- router ----------
  const ROUTES = [
    [/^#\/explore$/, () => renderExplore(), 'explore'],
    [/^#\/c\/([\w-]+)$/, m => renderCategory(m[1]), 'explore'],
    [/^#\/h\/([\w-]+)$/, m => renderHelper(m[1]), 'explore'],
    [/^#\/book\/([\w-]+)(?:\/([\w-]+))?$/, m => renderBook(m[1], m[2]), 'explore'],
    [/^#\/bookings$/, () => renderBookings(), 'bookings'],
    [/^#\/chat\/([\w-]+)$/, m => renderChat(m[1]), 'bookings', 'chat'],
    [/^#\/earn$/, () => renderEarn(), 'earn'],
    [/^#\/profile$/, () => renderProfile(), 'profile'],
  ];

  function route() {
    timers.forEach(t => { clearInterval(t); clearTimeout(t); });
    timers = [];
    const hash = location.hash || '#/explore';
    for (const [re, render, tab, page] of ROUTES) {
      const m = hash.match(re);
      if (!m) continue;
      if (tab !== 'earn') editingListing = false;
      document.body.dataset.page = page || tab;
      setTab(tab);
      window.scrollTo(0, 0);
      render(m);
      updateBadge();
      return;
    }
    location.replace('#/explore');
  }

  document.addEventListener('click', e => {
    const back = e.target.closest('[data-back]');
    if (back) {
      e.preventDefault();
      if (navCount > 0) history.back(); else location.hash = back.dataset.back;
      return;
    }
    if (e.target.closest('[data-allcities]')) setCity('all');
  });

  // ---------- start ----------
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  seed();
  const citySel = $('#city');
  citySel.innerHTML = cityOptions();
  citySel.value = state.profile.city;
  citySel.addEventListener('change', () => setCity(citySel.value));
  window.addEventListener('hashchange', () => { navCount++; route(); });
  route();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
