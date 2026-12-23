/* Shop Amazon section (Dec 2026): counts taps on Amazon links and shows one top pick in a slim bar on phones.
   Markup: <section data-amz-site="example.com">, links with data-amz-slot and data-amz-item.
   Counts go to the Boston Daily newsroom (Live page) as daily totals only: no cookies, no visitor details.
   Help: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon */
(function () {
  var sec = document.querySelector('[data-amz-site]');
  if (!sec || !sec.dataset.amzSite) return;
  var KEY = 'amzBarClosed';

  function count(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    var a = e.target.closest && e.target.closest('a[data-amz-slot]');
    if (!a || !navigator.sendBeacon) return;
    try {
      navigator.sendBeacon('https://bostondaily.us/api/shop-click',
        JSON.stringify({ site: sec.dataset.amzSite, slot: a.dataset.amzSlot, item: a.dataset.amzItem }));
    } catch (err) { /* counting must never get in the way of the link */ }
  }
  document.addEventListener('click', count);
  document.addEventListener('auxclick', count);

  /* Phone bar: appears after the section has been scrolled past, hides at the footer, stays closed once closed. */
  var first = sec.querySelector('a[data-amz-slot="card"]');
  var closed = false;
  try { closed = sessionStorage.getItem(KEY) === '1'; } catch (err) { /* storage blocked */ }
  /* data-amz-bar="off": the site already has its own sticky button. data-amz-wait: hide while this notice is open. */
  if (!first || closed || !window.matchMedia || sec.dataset.amzBar === 'off') return;
  var phone = window.matchMedia('(max-width:640px)');

  var bar = document.createElement('div');
  bar.className = 'amz-bar'; bar.hidden = true;
  bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Amazon top pick');
  var text = document.createElement('span'); text.className = 'amz-bar-text';
  var small = document.createElement('small'); small.textContent = 'Our pick · paid link';
  var name = document.createElement('strong'); name.textContent = sec.dataset.amzTop || first.dataset.amzItem.replace(/-/g, ' ');
  text.appendChild(small); text.appendChild(name);
  var go = document.createElement('a');
  go.className = 'amz-bar-go'; go.href = first.href; go.target = '_blank'; go.rel = 'sponsored nofollow noopener';
  go.dataset.amzSlot = 'bar'; go.dataset.amzItem = first.dataset.amzItem;
  go.textContent = 'See on Amazon'; go.setAttribute('aria-label', 'See on Amazon: ' + name.textContent + ' (opens in a new tab)');
  var x = document.createElement('button');
  x.type = 'button'; x.className = 'amz-bar-x'; x.textContent = '\u00d7'; x.setAttribute('aria-label', 'Close Amazon pick');
  bar.appendChild(text); bar.appendChild(go); bar.appendChild(x);
  document.body.appendChild(bar);

  var footer = document.querySelector('body > footer') || document.querySelector('footer');
  var waiting = false;
  function update() {
    waiting = false;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
    var past = sec.getBoundingClientRect().bottom < 0;
    var atFooter = footer && footer.getBoundingClientRect().top < window.innerHeight;
    var notice = sec.dataset.amzWait && document.querySelector(sec.dataset.amzWait);
    bar.hidden = closed || !!(notice && notice.offsetHeight) || typing || !phone.matches || !past || !!atFooter;
  }
  function queue() { if (!waiting) { waiting = true; requestAnimationFrame(update); } }
  x.addEventListener('click', function () {
    closed = true; bar.hidden = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (err) { /* storage blocked */ }
  });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  document.addEventListener('focusin', queue); document.addEventListener('focusout', queue);
  update();
})();
