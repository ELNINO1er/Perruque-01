/* IVOIRE & CO. — page d'accueil */
(function () {
  const { $, $$, D, IMG, fcfa, esc, byId, card, buyBox, reveal, store, toast } = window.IC;

  /* ---------- Héro vidéo ---------- */
  const slides = $$('.hero__slide'), bars = $$('#heroBars button');
  const DURATION = 9000;
  let si = 0, timer, paused = false, start = 0, elapsed = 0;
  const vids = s => $$('video', s);
  const play = v => { const p = v.play(); p && p.catch(() => {}); };
  function setBars() {
    bars.forEach((b, i) => {
      b.classList.toggle('is-on', i === si); b.classList.toggle('is-done', i < si);
      const bar = b.querySelector('i');
      bar.style.transition = 'none'; bar.style.width = i < si ? '100%' : '0%';
    });
    if (!paused) requestAnimationFrame(() => requestAnimationFrame(() => {
      const bar = bars[si].querySelector('i');
      bar.style.transition = `width ${DURATION - elapsed}ms linear`; bar.style.width = '100%';
    }));
  }
  function go(n) {
    vids(slides[si]).forEach(v => v.pause());
    slides[si].classList.remove('is-active');
    si = (n + slides.length) % slides.length;
    slides[si].classList.add('is-active');
    vids(slides[si]).forEach(v => { v.currentTime = 0; if (!paused) play(v); });
    elapsed = 0; schedule(); setBars();
  }
  function schedule() { clearTimeout(timer); if (paused) return; start = Date.now(); timer = setTimeout(() => go(si + 1), DURATION - elapsed); }
  $('#heroPrev').onclick = () => go(si - 1);
  $('#heroNext').onclick = () => go(si + 1);
  bars.forEach((b, i) => b.onclick = () => go(i));
  const pauseBtn = $('#heroPause');
  pauseBtn.onclick = () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '▶' : '❚❚';
    pauseBtn.setAttribute('aria-label', paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
    if (paused) { elapsed += Date.now() - start; clearTimeout(timer); vids(slides[si]).forEach(v => v.pause());
      const bar = bars[si].querySelector('i'); bar.style.transition = 'none'; bar.style.width = (elapsed / DURATION * 100) + '%'; }
    else { vids(slides[si]).forEach(play); schedule(); setBars(); }
  };
  // swipe mobile
  let sx = null; const hero = $('.hero');
  hero.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  hero.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(si + (dx < 0 ? 1 : -1)); sx = null; });
  schedule(); setBars();

  // la vidéo signature ne tourne que visible ; relance au retour sur l'onglet
  const sigVideo = $('.signature__bg'); let sigVisible = false;
  new IntersectionObserver(([e]) => { sigVisible = e.isIntersecting; sigVisible ? play(sigVideo) : sigVideo.pause(); }, { threshold: .15 }).observe(sigVideo);
  let heroVisible = true;
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; if (!paused) vids(slides[si]).forEach(v => heroVisible ? play(v) : v.pause()); }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (!paused && heroVisible) vids(slides[si]).forEach(play);
    if (sigVisible) play(sigVideo);
  });

  /* ---------- Meilleures ventes ---------- */
  const track = $('#bestTrack');
  track.innerHTML = D.products.map(card).join('');
  $$('.carousel [data-scroll]').forEach(b => b.onclick = () => track.scrollBy({ left: +b.dataset.scroll * track.clientWidth * 0.75, behavior: 'smooth' }));
  const arrows = () => {
    $('.carousel__prev').classList.toggle('is-off', track.scrollLeft < 10);
    $('.carousel__next').classList.toggle('is-off', track.scrollLeft + track.clientWidth > track.scrollWidth - 10);
  };
  track.addEventListener('scroll', arrows, { passive: true }); arrows();

  /* ---------- Produit à la une ---------- */
  buyBox($('#featuredBox'), byId('bassam-deep'));

  /* ---------- Spotlight ---------- */
  const sig = $('#signature'), spot = $('#spot');
  let raf;
  sig.addEventListener('pointermove', e => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = sig.getBoundingClientRect();
      spot.style.setProperty('--x', (e.clientX - r.left) + 'px');
      spot.style.setProperty('--y', (e.clientY - r.top) + 'px');
    });
  });
  sig.addEventListener('pointerleave', () => { spot.style.setProperty('--x', '52%'); spot.style.setProperty('--y', '42%'); });

  /* ---------- L'édit ---------- */
  const edit = [['riviera-wave', 0], ['bassam-deep', 0], ['bob-plateau', 0], ['signature-30', 0]].map(([id]) => byId(id));
  $('#editImages').innerHTML = edit.map((p, i) => `
    <figure><img src="${IMG + p.colors[0].imgs[0]}" alt="${esc(p.name)}" loading="lazy">
      <button class="hotspot" data-i="${i}" aria-label="${esc(p.name)}">${i + 1}</button></figure>`).join('');
  $('#editList').innerHTML = edit.map((p, i) => `
    <div class="look" data-i="${i}">
      <span class="look__num">${i + 1}</span>
      ${i === 0 ? '<span class="look__tag">Sélection</span>' : ''}
      <img src="${IMG + p.colors[0].imgs[0]}" alt="" loading="lazy">
      <div><h4>${esc(p.name)}</h4><p>${fcfa(p.price)}</p></div>
      <a class="look__btn" href="produit.html?id=${p.id}">Voir le produit</a>
    </div>`).join('');
  const looks = $$('.look'), spots = $$('.hotspot');
  const activate = i => { looks.forEach((l, k) => l.classList.toggle('is-on', k === i)); spots.forEach((s, k) => s.classList.toggle('is-on', k === i)); };
  spots.forEach(s => { s.onmouseenter = () => activate(+s.dataset.i); s.onclick = () => { activate(+s.dataset.i); looks[+s.dataset.i].scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }; });
  looks.forEach(l => l.onmouseenter = () => activate(+l.dataset.i));

  /* ---------- Avis ---------- */
  const tick = '<svg viewBox="0 0 24 24" class="tick"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>';
  $('#reviewTrack').innerHTML = D.reviews.map(r => {
    const p = byId(r.prod);
    return `<article class="review">
      <img src="${IMG + r.img}" alt="Cliente ${esc(r.name)}" loading="lazy">
      <div class="review__body">
        <div class="stars">★★★★★</div>
        <div class="review__who">${esc(r.name)} ${tick}</div>
        <p class="review__text">${esc(r.text)}</p>
        <a class="review__prod" href="produit.html?id=${p.id}"><img src="${IMG + p.colors[0].imgs[0]}" alt=""><div><b>${esc(p.name)}</b><span>${fcfa(p.price)} · ${esc(r.city)}</span></div></a>
      </div></article>`;
  }).join('');
  const rt = $('#reviewTrack');
  const step = () => (rt.firstElementChild ? rt.firstElementChild.offsetWidth : 300) + 30;
  $('#revPrev').onclick = () => rt.scrollBy({ left: -step(), behavior: 'smooth' });
  $('#revNext').onclick = () => rt.scrollBy({ left: step(), behavior: 'smooth' });

  /* ---------- Compteurs ---------- */
  const cio = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return; cio.unobserve(en.target);
    const el = en.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1600;
    const tickN = now => {
      const k = Math.min(1, Math.max(0, (now - t0) / dur)), v = to * (1 - Math.pow(1 - k, 3));
      el.textContent = (dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('fr-FR').replace(/[  ]/g, ' ')) + suf;
      if (k < 1) requestAnimationFrame(tickN);
    };
    requestAnimationFrame(tickN);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Roue Jouer & Gagner ---------- */
  const prizes = [
    { label: '-10 %', code: 'AKWABA10', c: '#f3e9e1' }, { label: 'Livraison', code: 'LIVRAISON', c: '#bfa27c' },
    { label: '-15 %', code: 'IVOIRE15', c: '#f3e9e1' }, { label: '-10 %', code: 'AKWABA10', c: '#bfa27c' },
    { label: '-20 %', code: 'REINE20', c: '#f3e9e1' }, { label: 'Livraison', code: 'LIVRAISON', c: '#bfa27c' }
  ];
  const disc = $('#wheelDisc'), seg = 360 / prizes.length;
  disc.style.background = `conic-gradient(${prizes.map((p, i) => `${p.c} ${i * seg}deg ${(i + 1) * seg}deg`).join(',')})`;
  disc.innerHTML = prizes.map((p, i) => `<span style="transform:rotate(${i * seg + seg / 2}deg)"><em>${p.label}</em></span>`).join('');
  const res = $('#spinResult');
  const showWin = w => { res.innerHTML = `🎉 Vous gagnez <b>${w.label === 'Livraison' ? 'la livraison offerte' : w.label}</b> — code <b class="code">${w.code}</b> (appliqué à la commande)`; };
  let won = store.get('ivoire_spin', null), spinning = false;
  if (won && won.code) { showWin(won); disc.style.transform = `rotate(${won.rot}deg)`; }
  $('#spinBtn').onclick = () => {
    if (spinning) return;
    if (won && won.code) { toast(`Vous avez déjà gagné : code <b>${won.code}</b>`); return; }
    spinning = true;
    const i = Math.floor(Math.random() * prizes.length);
    const rot = 360 * 6 + (360 - (i * seg + seg / 2));
    disc.style.transform = `rotate(${rot}deg)`;
    res.textContent = 'La roue tourne…';
    setTimeout(() => {
      won = { ...prizes[i], rot: rot % 360 }; store.set('ivoire_spin', won); store.set('ivoire_promo', won.code);
      showWin(won); spinning = false; toast(`Code <b>${won.code}</b> enregistré pour votre commande`);
    }, 4200);
  };

  /* ---------- Animations d'apparition ---------- */
  reveal('.section-head, #bestTrack .card', 90);
  reveal('.featured .bb__gallery, .featured .bb__info', 140);
  reveal('.signature__content > *', 120);
  reveal('.edit .display, .edit .sub, .edit__images figure, .look', 90);
  reveal('.features__item', 140);
  reveal('.reviews .container, .review', 110);
  reveal('.story__img, .story__text > *', 110);
})();
