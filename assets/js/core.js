/* IVOIRE & CO. — cœur commun : shell, panier, favoris, recherche, transitions, module d'achat */
window.IC = (function () {
  const D = window.IC_DATA;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const IMG = 'assets/img/', VID = 'assets/video/';
  const fcfa = n => Math.round(n).toLocaleString('fr-FR').replace(/[  ]/g, ' ') + ' FCFA';
  const byId = id => D.products.find(p => p.id === id);
  const priceFor = (p, len) => p.price + Math.max(0, p.lengths.indexOf(+len)) * D.LENGTH_STEP;
  const oldFor = (p, len) => p.old ? p.old + Math.max(0, p.lengths.indexOf(+len)) * D.LENGTH_STEP : 0;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const page = document.body.dataset.page || 'home';
  const isHome = page === 'home';
  const link = hash => (isHome ? '' : 'index.html') + hash;

  const ICON = {
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    bag: '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/></svg>',
    burger: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.2z"/></svg>',
    star: '★'
  };
  const stars = r => `<span class="stars" aria-label="Note ${r} sur 5">${'★'.repeat(Math.round(r))}${'☆'.repeat(5 - Math.round(r))}</span>`;

  /* =================== SHELL =================== */
  const nav = [
    ['Accueil', 'index.html', 'home'], ['Boutique', 'boutique.html', 'shop'], ['Les Édits', link('#edit'), 'edit'],
    ['Jouer & Gagner', link('#jeu'), 'jeu'], ['Lookbook', link('#lookbook'), 'lookbook'], ['Notre Histoire', link('#histoire'), 'histoire']
  ];
  function renderShell() {
    const top = $('#shell-top'), bottom = $('#shell-bottom');
    if (top) top.outerHTML = `
      <div class="announce"><div class="announce__track" id="announceTrack">
        <span>VOTRE ÈRE CAPILLAIRE COMMENCE ICI</span>
        <span>LIVRAISON OFFERTE À ABIDJAN DÈS ${fcfa(D.FREE_SHIP).toUpperCase()}</span>
        <span>PAYEZ PAR ORANGE MONEY · MTN MOMO · WAVE · MOOV</span>
      </div></div>
      <div class="flagline" aria-hidden="true"><i></i><i></i><i></i></div>
      <header class="header" id="header"><div class="header__inner">
        <button class="icon-btn header__burger" data-open="menu" aria-label="Ouvrir le menu">${ICON.burger}</button>
        <nav class="nav" aria-label="Menu principal">
          ${nav.map(([t, h, k]) => `<a href="${h}" data-nav="${k}" class="${(k === page) ? 'is-active' : ''}">${t}</a>`).join('')}
        </nav>
        <a href="index.html" class="logo">IVOIRE &amp; CO.</a>
        <div class="header__icons">
          <button class="icon-btn" data-open="search" aria-label="Rechercher">${ICON.search}</button>
          <button class="icon-btn badge-btn" data-open="account" aria-label="Mon espace et favoris">${ICON.user}<b class="badge" id="wishCount">0</b></button>
          <button class="icon-btn badge-btn" data-open="cart" aria-label="Panier">${ICON.bag}<b class="badge" id="cartCount">0</b></button>
        </div>
      </div></header>`;
    if (bottom) bottom.outerHTML = `
      <footer class="footer"><div class="footer__inner">
        <div>
          <h4>Menu principal</h4>
          <ul>${nav.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
          <div class="socials">
            <a href="https://www.facebook.com" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v7h4v-7h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"/></svg></a>
            <a href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24"><path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm4 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.3-2.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/></svg></a>
            <a href="https://www.youtube.com" target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24"><path d="M22 8.2c-.2-1.6-1-2.6-2.6-2.8C17 5 12 5 12 5s-5 0-7.4.4C3 5.6 2.2 6.6 2 8.2 1.8 9.4 1.8 12 1.8 12s0 2.6.2 3.8c.2 1.6 1 2.6 2.6 2.8C7 19 12 19 12 19s5 0 7.4-.4c1.6-.2 2.4-1.2 2.6-2.8.2-1.2.2-3.8.2-3.8s0-2.6-.2-3.8zM10 15V9l5 3z"/></svg></a>
            <a href="https://www.tiktok.com" target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M16 3c.3 2.3 1.8 3.9 4 4v3.2c-1.5 0-2.8-.4-4-1.2V15a6 6 0 1 1-6-6v3.3a2.7 2.7 0 1 0 2.7 2.7V3z"/></svg></a>
            <a href="https://wa.me/${D.WHATSAPP}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>
          </div>
        </div>
        <div>
          <h4>Informations</h4>
          <ul>
            <li><a href="infos.html#contact">Contact : Cocody Riviera 3, Abidjan</a></li>
            <li><a href="infos.html#livraison">Livraison &amp; paiement</a></li>
            <li><a href="infos.html#retours">Retours &amp; remboursements</a></li>
            <li><a href="infos.html#entretien">Guide d'entretien</a></li>
            <li><a href="infos.html#cgv">Conditions générales de vente</a></li>
            <li><a href="infos.html#confidentialite">Politique de confidentialité</a></li>
          </ul>
        </div>
        <div class="footer__right">
          <div class="why">
            <h5>Pourquoi IVOIRE &amp; Co.</h5>
            <div class="why__grid">
              <div><svg viewBox="0 0 24 24"><path d="M2 7h12v9H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg><p><b>Livraison offerte</b><span>Dès ${fcfa(D.FREE_SHIP)} à Abidjan</span></p></div>
              <div><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/></svg><p><b>Retours faciles</b><span>Sous 14 jours</span></p></div>
              <div><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><p><b>Paiement sécurisé</b><span>Mobile Money &amp; carte</span></p></div>
              <div><svg viewBox="0 0 24 24"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg><p><b>Pensée pour nos peaux</b><span>Lace qui fond sur chaque carnation</span></p></div>
            </div>
          </div>
          <form class="newsletter" id="newsletter" novalidate>
            <input type="email" name="email" required placeholder="Adresse e-mail" aria-label="Adresse e-mail">
            <button type="submit">S'inscrire</button>
          </form>
          <p class="newsletter__msg" id="newsMsg" role="status"></p>
        </div>
      </div>
      <div class="footer__bottom"><span>© 2026 IVOIRE &amp; Co. — Abidjan, Côte d'Ivoire</span><a href="infos.html#cgv">CGV et politiques</a></div>
      </footer>

      <a class="wa-float" href="https://wa.me/${D.WHATSAPP}" target="_blank" rel="noopener" aria-label="Commander sur WhatsApp">${ICON.wa}</a>
      <button class="to-top" id="toTop" aria-label="Remonter en haut">↑</button>

      <div class="drawer drawer--left" id="menuDrawer" aria-hidden="true" role="dialog" aria-label="Menu">
        <div class="drawer__head"><span class="logo logo--sm">IVOIRE &amp; CO.</span><button class="icon-btn" data-close aria-label="Fermer">✕</button></div>
        <nav class="drawer__nav">${nav.map(([t, h], i) => `<a href="${h}" style="--i:${i}">${t}</a>`).join('')}</nav>
        <div class="drawer__thumbs">${D.products.slice(0, 3).map(p => `<a href="produit.html?id=${p.id}"><img src="${IMG + p.colors[0].imgs[0]}" alt="${esc(p.name)}" loading="lazy"></a>`).join('')}</div>
      </div>

      <div class="drawer drawer--right" id="cartDrawer" aria-hidden="true" role="dialog" aria-label="Panier">
        <div class="drawer__head"><h4>Votre panier <small id="cartHeadCount"></small></h4><button class="icon-btn" data-close aria-label="Fermer">✕</button></div>
        <div class="ship-bar"><p id="shipMsg"></p><div class="ship-bar__track"><i id="shipFill"></i></div></div>
        <div class="cart__items" id="cartItems"></div>
        <div class="cart__foot">
          <div class="cart__total"><span>Sous-total</span><b id="cartTotal">0 FCFA</b></div>
          <p class="muted">Livraison et codes promo calculés à l'étape suivante.</p>
          <a class="btn btn--dark btn--block" id="checkoutBtn" href="commande.html">Passer la commande</a>
          <button class="btn btn--outline btn--block" data-close>Continuer mes achats</button>
        </div>
      </div>

      <div class="drawer drawer--right" id="accountDrawer" aria-hidden="true" role="dialog" aria-label="Mon espace">
        <div class="drawer__head"><h4>Mon espace</h4><button class="icon-btn" data-close aria-label="Fermer">✕</button></div>
        <div class="account">
          <div id="lastOrder"></div>
          <h5>Mes favoris</h5>
          <div class="cart__items" id="wishItems"></div>
        </div>
      </div>

      <div class="search" id="searchBox" aria-hidden="true" role="dialog" aria-label="Recherche">
        <div class="search__inner">
          <input id="searchInput" type="search" placeholder="Rechercher : lisse, bob, bouclée, cuivré…" aria-label="Rechercher">
          <button class="icon-btn" data-close aria-label="Fermer">✕</button>
        </div>
        <div class="search__tags">${['Lisse', 'Bouclée', 'Bob', 'Platine', 'Cuivré', 'Kinky'].map(t => `<button data-q="${t}">${t}</button>`).join('')}</div>
        <div class="search__results" id="searchResults"></div>
      </div>

      <div class="overlay" id="overlay"></div>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  }

  /* =================== CART / WISH =================== */
  // normalise les paniers enregistrés (ancienne version comprise)
  const cleanCart = arr => (Array.isArray(arr) ? arr : []).filter(l => l && byId(l.id)).map(l => {
    const p = byId(l.id);
    const len = p.lengths.includes(parseInt(l.len)) ? parseInt(l.len) : p.lengths[0];
    const color = p.colors.some(c => c.name === l.color) ? l.color : p.colors[0].name;
    return { key: `${l.id}|${len}|${color}`, id: l.id, q: Math.min(10, Math.max(1, parseInt(l.q) || 1)), len, color };
  }).reduce((acc, l) => { const x = acc.find(a => a.key === l.key); x ? (x.q = Math.min(10, x.q + l.q)) : acc.push(l); return acc; }, []);
  let cart = cleanCart(store.get('ivoire_cart', []));
  let wish = store.get('ivoire_wish', []).filter(id => byId(id));
  const listeners = [];
  const saveCart = () => { store.set('ivoire_cart', cart); renderCart(); listeners.forEach(f => f(cart)); };
  const cartTotal = () => cart.reduce((s, l) => s + l.q * priceFor(byId(l.id), l.len), 0);
  const imgOf = (p, colorName) => (p.colors.find(c => c.name === colorName) || p.colors[0]).imgs[0];

  function addToCart(id, q = 1, len, color, { open: doOpen = true, silent = false } = {}) {
    const p = byId(id); if (!p) return;
    len = len || p.lengths[0]; color = color || p.colors[0].name;
    const key = `${id}|${len}|${color}`;
    const line = cart.find(l => l.key === key);
    line ? (line.q = Math.min(10, line.q + q)) : cart.push({ key, id, q, len, color });
    saveCart();
    bump($('#cartCount'));
    if (!silent) toast(`<b>${esc(p.name)}</b> ajoutée au panier`, doOpen ? null : { label: 'Voir', fn: () => open('cart') });
    if (doOpen) open('cart');
  }
  function bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  function renderCart() {
    const count = cart.reduce((s, l) => s + l.q, 0), total = cartTotal();
    const cc = $('#cartCount'); if (!cc) return;
    cc.textContent = count; cc.classList.toggle('has', count > 0);
    $('#cartHeadCount').textContent = count ? `(${count})` : '';
    $('#cartTotal').textContent = fcfa(total);
    const left = D.FREE_SHIP - total;
    $('#shipMsg').innerHTML = !count ? 'Livraison offerte à Abidjan dès ' + fcfa(D.FREE_SHIP)
      : left > 0 ? `Plus que <b>${fcfa(left)}</b> pour la livraison offerte à Abidjan` : '🎉 Livraison offerte à Abidjan débloquée !';
    $('#shipFill').style.width = Math.min(100, total / D.FREE_SHIP * 100) + '%';
    $('#checkoutBtn').classList.toggle('is-disabled', !count);
    $('#cartItems').innerHTML = count ? cart.map((l, i) => {
      const p = byId(l.id);
      return `<div class="ci" style="--i:${i}">
        <a href="produit.html?id=${p.id}"><img src="${IMG + imgOf(p, l.color)}" alt=""></a>
        <div><a href="produit.html?id=${p.id}"><b>${esc(p.name)}</b></a><small>${l.len}" · ${esc(l.color)}</small>
          <div class="ci__qty"><button data-a="-" data-i="${i}" aria-label="Moins">−</button><span>${l.q}</span><button data-a="+" data-i="${i}" aria-label="Plus">+</button></div></div>
        <div class="ci__right">${fcfa(priceFor(p, l.len) * l.q)}<button class="ci__rm" data-a="x" data-i="${i}">Retirer</button></div></div>`;
    }).join('') : `<div class="cart__empty"><p>Votre panier est vide.</p><a class="btn btn--dark btn--sm" href="boutique.html">Découvrir la boutique</a></div>`;
  }

  function toggleWish(id) {
    wish = wish.includes(id) ? wish.filter(x => x !== id) : [...wish, id];
    store.set('ivoire_wish', wish); renderWish();
    const on = wish.includes(id);
    $$(`[data-wish="${id}"]`).forEach(b => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    toast(on ? 'Ajoutée à vos favoris ♥' : 'Retirée des favoris', on ? { label: 'Voir', fn: () => open('account') } : null);
    return on;
  }
  function renderWish() {
    const wc = $('#wishCount'); if (!wc) return;
    wc.textContent = wish.length; wc.classList.toggle('has', wish.length > 0);
    $('#wishItems').innerHTML = wish.length ? wish.map(id => {
      const p = byId(id);
      return `<div class="ci"><a href="produit.html?id=${id}"><img src="${IMG + p.colors[0].imgs[0]}" alt=""></a>
        <div><a href="produit.html?id=${id}"><b>${esc(p.name)}</b></a><small>${fcfa(p.price)}</small></div>
        <div class="ci__right"><button class="btn btn--dark btn--xs" data-wadd="${id}">Ajouter</button><button class="ci__rm" data-wrm="${id}">Retirer</button></div></div>`;
    }).join('') : '<p class="cart__empty">Aucun favori pour le moment. Touchez ♥ sur une perruque pour l\'enregistrer.</p>';
    const last = store.get('ivoire_last_order', null);
    $('#lastOrder').innerHTML = last ? `<div class="last-order"><small>Dernière commande</small><b>${esc(last.num)}</b><span>${fcfa(last.total)} · ${esc(last.date)}</span><span>Statut : en préparation à Abidjan</span></div>` : '';
  }

  /* =================== DRAWERS =================== */
  const panels = () => ({ menu: $('#menuDrawer'), cart: $('#cartDrawer'), search: $('#searchBox'), account: $('#accountDrawer') });
  let lastFocus = null;
  function open(name) {
    closeAll(true); const p = panels()[name]; if (!p) return;
    lastFocus = document.activeElement;
    p.classList.add('on'); p.setAttribute('aria-hidden', 'false');
    $('#overlay').classList.add('on'); document.documentElement.classList.add('no-scroll');
    setTimeout(() => { const f = name === 'search' ? $('#searchInput') : p.querySelector('button, a'); f && f.focus({ preventScroll: true }); }, 350);
  }
  function closeAll(keep) {
    Object.values(panels()).forEach(p => { if (p) { p.classList.remove('on'); p.setAttribute('aria-hidden', 'true'); } });
    const o = $('#overlay'); o && o.classList.remove('on'); document.documentElement.classList.remove('no-scroll');
    if (!keep && lastFocus) { lastFocus.focus && lastFocus.focus({ preventScroll: true }); lastFocus = null; }
  }

  /* =================== TOAST =================== */
  let tt;
  function toast(html, action) {
    const t = $('#toast'); if (!t) return;
    t.innerHTML = `<span>${html}</span>${action ? `<button>${action.label}</button>` : ''}`;
    if (action) t.querySelector('button').onclick = () => { t.classList.remove('on'); action.fn(); };
    t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* =================== CARTES PRODUIT =================== */
  function card(p) {
    const c0 = p.colors[0];
    const alt = c0.imgs[1] || (p.colors[1] && p.colors[1].imgs[0]) || c0.imgs[0];
    return `<article class="card" data-id="${p.id}">
      <div class="card__mwrap">
        <a class="card__media" href="produit.html?id=${p.id}" aria-label="${esc(p.name)}">
          ${p.tag ? `<span class="card__badge">${p.tag}</span>` : ''}
          <img class="main" src="${IMG + c0.imgs[0]}" alt="${esc(p.name)}" loading="lazy">
          <img class="alt" src="${IMG + alt}" alt="" loading="lazy">
        </a>
        <button class="card__heart ${wish.includes(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Ajouter ${esc(p.name)} aux favoris">${ICON.heart}</button>
        <button class="card__quick" data-quick="${p.id}">${ICON.bag} Ajout rapide</button>
      </div>
      <div class="card__body">
        <h3 class="card__name"><a href="produit.html?id=${p.id}">${esc(p.name)}</a></h3>
        <p class="card__price">Dès ${fcfa(p.price)}${p.old ? `<s>${fcfa(p.old)}</s>` : ''}</p>
        <div class="card__dots">${p.colors.map((c, i) => `<button class="mini-swatch ${i ? '' : 'is-on'}" style="--c:${c.hex}" data-cimg="${c.imgs[0]}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div>
      </div>
    </article>`;
  }
  // délégation globale pour les cartes
  document.addEventListener('click', e => {
    const w = e.target.closest('[data-wish]'); if (w) { e.preventDefault(); toggleWish(w.dataset.wish); return; }
    const q = e.target.closest('[data-quick]'); if (q) { e.preventDefault(); addToCart(q.dataset.quick, 1, null, null, { open: true }); return; }
    const sw = e.target.closest('.mini-swatch');
    if (sw && sw.closest('.card')) {
      e.preventDefault();
      const cardEl = sw.closest('.card');
      $$('.mini-swatch', cardEl).forEach(x => x.classList.toggle('is-on', x === sw));
      swapImg(cardEl.querySelector('img.main'), IMG + sw.dataset.cimg);
    }
  });
  document.addEventListener('mouseover', e => {
    const sw = e.target.closest('.mini-swatch'); if (!sw) return;
    const cardEl = sw.closest('.card'); if (!cardEl) return;
    $$('.mini-swatch', cardEl).forEach(x => x.classList.toggle('is-on', x === sw));
    swapImg(cardEl.querySelector('img.main'), IMG + sw.dataset.cimg);
  });
  function swapImg(img, src) {
    if (!img || img.getAttribute('src') === src) return;
    img.classList.add('is-swapping');
    const pre = new Image(); pre.onload = pre.onerror = () => { img.src = src; requestAnimationFrame(() => img.classList.remove('is-swapping')); }; pre.src = src;
  }

  /* =================== MODULE D'ACHAT (couleur / longueur / galerie) =================== */
  function buyBox(root, p, opts = {}) {
    const full = !!opts.full;
    const params = new URLSearchParams(location.search);
    let color = (full && p.colors.find(c => c.key === params.get('couleur'))) || p.colors[0];
    let len = (full && p.lengths.includes(+params.get('longueur'))) ? +params.get('longueur') : (p.lengths[1] || p.lengths[0]);
    let gi = 0;
    const media = () => [...color.imgs.map(src => ({ t: 'img', src })), ...(p.video ? [{ t: 'video', src: p.video }] : [])];

    root.innerHTML = `
      <div class="bb__gallery">
        <div class="bb__stage" tabindex="0" aria-label="Galerie de ${esc(p.name)}">
          <div class="bb__media"></div>
          <button class="bb__nav bb__nav--prev" aria-label="Média précédent">←</button>
          <button class="bb__nav bb__nav--next" aria-label="Média suivant">→</button>
          <span class="bb__count"></span>
          ${full ? `<button class="bb__wish card__heart ${wish.includes(p.id) ? 'is-on' : ''}" data-wish="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Favori">${ICON.heart}</button>` : ''}
        </div>
        <div class="${full ? 'bb__thumbs' : 'bb__dots'}"></div>
      </div>
      <div class="bb__info">
        <p class="bb__vendor">IVOIRE &amp; CO. · ${esc(p.texture)}</p>
        <h${full ? 1 : 3} class="bb__name">${full ? esc(p.name) : `<a href="produit.html?id=${p.id}">${esc(p.name)}</a>`}</h${full ? 1 : 3}>
        <a class="bb__rating" href="${full ? '#avis' : `produit.html?id=${p.id}#avis`}">${stars(p.rating)} <span>${p.rating.toFixed(1)} · ${p.count} avis</span></a>
        <p class="bb__price"><span class="bb__now"></span><s class="bb__old"></s></p>
        <p class="muted">Taxes incluses · Livraison calculée à la commande · Abidjan sous 24h</p>
        ${full ? `<p class="bb__short">${esc(p.short)}</p>` : ''}
        <p class="bb__label">Couleur : <b class="bb__colorName"></b></p>
        <div class="swatches" role="radiogroup" aria-label="Couleur">
          ${p.colors.map(c => `<button class="swatch" role="radio" style="--c:${c.hex}" data-color="${c.key}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}
        </div>
        <p class="bb__label">Longueur : <b class="bb__lenName"></b></p>
        <div class="pills" role="radiogroup" aria-label="Longueur">
          ${p.lengths.map(l => `<button class="pill" role="radio" data-len="${l}">${l}"</button>`).join('')}
        </div>
        <div class="buy-row">
          <div class="qty"><button class="bb__minus" aria-label="Diminuer">−</button><input class="bb__qty" value="1" inputmode="numeric" aria-label="Quantité"><button class="bb__plus" aria-label="Augmenter">+</button></div>
          <button class="btn btn--outline bb__add">${ICON.bag} Ajouter au panier</button>
          <button class="btn btn--dark btn--wide bb__buy">Acheter maintenant</button>
        </div>
        <p class="bb__stock"><i></i> En stock à Abidjan — expédiée aujourd'hui si commandée avant 16h</p>
        <ul class="pay-list">
          <li><span class="dot" style="background:#ff7900"></span>Orange Money</li>
          <li><span class="dot" style="background:#ffcc00"></span>MTN MoMo</li>
          <li><span class="dot" style="background:#1dc4ff"></span>Wave</li>
          <li><span class="dot" style="background:#0066b3"></span>Moov Money</li>
          <li><span class="dot" style="background:#2b1d1a"></span>À la livraison</li>
        </ul>
        ${full ? '' : `<a class="link-arrow" href="produit.html?id=${p.id}">Voir tous les détails →</a>`}
      </div>`;

    const stage = $('.bb__media', root), qty = $('.bb__qty', root);
    function showMedia(dir = 0) {
      const list = media(); gi = (gi + list.length) % list.length;
      const m = list[gi];
      const el = document.createElement(m.t === 'video' ? 'video' : 'img');
      if (m.t === 'video') { Object.assign(el, { src: VID + m.src, muted: true, loop: true, playsInline: true, autoplay: true }); el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); }
      else { el.src = IMG + m.src; el.alt = `${p.name} — ${color.name}`; }
      el.className = 'bb__item enter' + (dir < 0 ? ' from-left' : dir > 0 ? ' from-right' : '');
      const olds = $$('.bb__item', stage);
      stage.appendChild(el);
      let started = false;
      const go = () => {
        if (started) return; started = true;
        setTimeout(() => {
          el.classList.remove('enter');
          olds.forEach(o => { o.classList.add('leave'); setTimeout(() => o.remove(), 600); });
          if (m.t === 'video') { const pr = el.play(); pr && pr.catch(() => {}); }
        }, 30);
      };
      if (m.t === 'img' && !el.complete) { el.onload = el.onerror = go; setTimeout(go, 2500); } else go();
      $('.bb__count', root).textContent = `${gi + 1} / ${list.length}`;
      const nav = $(full ? '.bb__thumbs' : '.bb__dots', root);
      nav.innerHTML = list.map((x, i) => full
        ? `<button class="thumb ${i === gi ? 'is-on' : ''}" data-gi="${i}" aria-label="Média ${i + 1}">${x.t === 'video' ? `<video src="${VID + x.src}" muted preload="metadata"></video><span class="thumb__play">${ICON.play}</span>` : `<img src="${IMG + x.src}" alt="">`}</button>`
        : `<button class="${i === gi ? 'on' : ''}" data-gi="${i}" aria-label="Média ${i + 1}"></button>`).join('');
      $$('.bb__nav', root).forEach(b => b.hidden = list.length < 2);
    }
    function updateInfo() {
      $$('.swatch', root).forEach(s => { const on = s.dataset.color === color.key; s.classList.toggle('is-active', on); s.setAttribute('aria-checked', on); });
      $$('.pill', root).forEach(s => { const on = +s.dataset.len === len; s.classList.toggle('is-active', on); s.setAttribute('aria-checked', on); });
      $('.bb__colorName', root).textContent = color.name;
      $('.bb__lenName', root).textContent = len + ' pouces';
      const now = $('.bb__now', root);
      now.textContent = fcfa(priceFor(p, len)); now.classList.remove('flash'); void now.offsetWidth; now.classList.add('flash');
      $('.bb__old', root).textContent = p.old ? fcfa(oldFor(p, len)) : '';
      if (full) {
        const u = new URL(location.href); u.searchParams.set('couleur', color.key); u.searchParams.set('longueur', len);
        history.replaceState(null, '', u);
      }
      opts.onChange && opts.onChange({ color, len, price: priceFor(p, len), img: color.imgs[0] });
    }
    root.addEventListener('click', e => {
      const sw = e.target.closest('.swatch');
      if (sw) { const c = p.colors.find(x => x.key === sw.dataset.color); if (c !== color) { color = c; gi = 0; showMedia(1); updateInfo(); } return; }
      const pl = e.target.closest('.pill'); if (pl) { len = +pl.dataset.len; updateInfo(); return; }
      const g = e.target.closest('[data-gi]'); if (g) { const n = +g.dataset.gi; if (n !== gi) { const d = n > gi ? 1 : -1; gi = n; showMedia(d); } return; }
      if (e.target.closest('.bb__nav--prev')) { gi--; showMedia(-1); }
      if (e.target.closest('.bb__nav--next')) { gi++; showMedia(1); }
      if (e.target.closest('.bb__minus')) qty.value = Math.max(1, (parseInt(qty.value) || 1) - 1);
      if (e.target.closest('.bb__plus')) qty.value = Math.min(10, (parseInt(qty.value) || 1) + 1);
      if (e.target.closest('.bb__add')) addToCart(p.id, clampQty(), len, color.name, { open: true });
      if (e.target.closest('.bb__buy')) { addToCart(p.id, clampQty(), len, color.name, { open: false, silent: true }); navigate('commande.html'); }
    });
    // survol d'une pastille = aperçu
    root.addEventListener('mouseover', e => {
      const sw = e.target.closest('.swatch'); if (!sw) return;
      $('.bb__colorName', root).textContent = p.colors.find(x => x.key === sw.dataset.color).name;
    });
    root.addEventListener('mouseout', e => { if (e.target.closest('.swatch')) $('.bb__colorName', root).textContent = color.name; });
    qty.addEventListener('change', clampQty);
    function clampQty() { const v = Math.min(10, Math.max(1, parseInt(qty.value) || 1)); qty.value = v; return v; }
    // swipe
    let sx = null;
    const st = $('.bb__stage', root);
    st.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    st.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) { gi += dx < 0 ? 1 : -1; showMedia(dx < 0 ? 1 : -1); } sx = null; });
    st.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { gi++; showMedia(1); } if (e.key === 'ArrowLeft') { gi--; showMedia(-1); } });
    // zoom (page produit)
    if (full) {
      st.addEventListener('mousemove', e => {
        const img = $('.bb__item:not(.leave)', st); if (!img || img.tagName !== 'IMG') return;
        const r = st.getBoundingClientRect();
        img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
        st.classList.add('zoom');
      });
      st.addEventListener('mouseleave', () => st.classList.remove('zoom'));
    }
    showMedia(0); updateInfo();
    return { get state() { return { color, len, qty: clampQty() }; }, add: () => addToCart(p.id, clampQty(), len, color.name, { open: true }) };
  }

  /* =================== TRANSITIONS DE PAGE =================== */
  function navigate(href) {
    const c = $('#curtain');
    if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) { location.href = href; return; }
    c.classList.add('is-in');
    setTimeout(() => { location.href = href; }, 520);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
    const href = a.getAttribute('href');
    if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (/^(https?:|mailto:|tel:|#)/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.origin !== location.origin) return;
    closeAll(true);
    if (url.pathname === location.pathname && url.hash) {
      e.preventDefault();
      const t = document.querySelector(url.hash);
      if (t) { t.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', url.hash); }
      return;
    }
    e.preventDefault(); navigate(url.href);
  });
  addEventListener('pageshow', e => { const c = $('#curtain'); if (c) c.classList.remove('is-in'); if (e.persisted) { cart = cleanCart(store.get('ivoire_cart', [])); wish = store.get('ivoire_wish', []).filter(id => byId(id)); renderCart(); renderWish(); } });

  /* =================== REVEAL =================== */
  const rv = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); }
  }), { threshold: .1, rootMargin: '0px 0px -40px 0px' }) : null;
  function reveal(sel, stagger = 90) {
    $$(sel).forEach((el, i) => {
      if (el.classList.contains('reveal')) return;
      el.classList.add('reveal'); el.style.setProperty('--d', (i % 4) * stagger + 'ms');
      rv ? rv.observe(el) : el.classList.add('in');
    });
  }

  /* =================== INIT =================== */
  function init() {
    renderShell();
    // annonce rotative
    const ann = $$('#announceTrack span'); let ai = 0;
    if (ann.length) { ann[0].classList.add('is-on'); setInterval(() => { ann[ai].classList.remove('is-on'); ai = (ai + 1) % ann.length; ann[ai].classList.add('is-on'); }, 3800); }
    // header + to-top
    const header = $('#header'), toTop = $('#toTop');
    let lastY = 0;
    const onScroll = () => {
      const y = scrollY;
      header.classList.toggle('is-scrolled', y > 10);
      header.classList.toggle('is-hidden', y > 400 && y > lastY && !document.documentElement.classList.contains('no-scroll'));
      toTop.classList.toggle('on', y > 900);
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
    // ouvertures
    document.addEventListener('click', e => {
      const o = e.target.closest('[data-open]'); if (o) { open(o.dataset.open); return; }
      if (e.target.closest('[data-close]') || e.target.id === 'overlay') closeAll();
      const c = e.target.closest('#cartItems [data-a]');
      if (c) {
        const l = cart[+c.dataset.i]; if (!l) return;
        if (c.dataset.a === '+') l.q = Math.min(10, l.q + 1);
        if (c.dataset.a === '-') l.q--;
        if (c.dataset.a === 'x' || l.q < 1) cart.splice(+c.dataset.i, 1);
        saveCart();
      }
      const wa = e.target.closest('[data-wadd]'); if (wa) addToCart(wa.dataset.wadd, 1, null, null, { open: true });
      const wr = e.target.closest('[data-wrm]'); if (wr) toggleWish(wr.dataset.wrm);
    });
    $('#checkoutBtn').addEventListener('click', e => { if (!cart.length) { e.preventDefault(); e.stopPropagation(); toast('Votre panier est vide'); } }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
    // recherche
    const sr = $('#searchResults'), si = $('#searchInput');
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const doSearch = () => {
      const q = norm(si.value.trim());
      const list = q ? D.products.filter(p => norm([p.name, p.texture, p.short, p.cat, ...p.colors.map(c => c.name)].join(' ')).includes(q)) : [];
      sr.innerHTML = q && !list.length ? '<p class="muted">Aucun résultat. Essayez « lisse », « bob » ou « cuivré ».</p>'
        : list.map(p => `<a href="produit.html?id=${p.id}"><img src="${IMG + p.colors[0].imgs[0]}" alt=""><span>${esc(p.name)}</span><span class="muted">${fcfa(p.price)}</span></a>`).join('');
    };
    si.addEventListener('input', doSearch);
    si.addEventListener('keydown', e => { if (e.key === 'Enter' && si.value.trim()) navigate('boutique.html?q=' + encodeURIComponent(si.value.trim())); });
    $$('.search__tags button').forEach(b => b.onclick = () => { si.value = b.dataset.q; doSearch(); });
    // newsletter
    $('#newsletter').addEventListener('submit', e => {
      e.preventDefault();
      const inp = e.target.email, ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
      inp.classList.toggle('is-error', !ok);
      $('#newsMsg').textContent = ok ? 'Merci ! Votre code -10 % AKWABA10 est actif.' : 'Merci d\'entrer une adresse e-mail valide.';
      if (ok) e.target.reset();
    });
    renderCart(); renderWish();
    reveal('.footer__inner > div', 120);
  }
  init();

  return { $, $$, D, IMG, VID, ICON, fcfa, esc, byId, priceFor, store, stars, card, buyBox, addToCart, toggleWish, open, closeAll, toast, reveal, navigate, swapImg, onCart: f => listeners.push(f), get cart() { return cart; }, clearCart() { cart = []; saveCart(); }, cartTotal };
})();
