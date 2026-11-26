/* IVOIRE & CO. — commande */
(function () {
  const IC = window.IC;
  const { $, $$, D, IMG, fcfa, esc, byId, priceFor, store, toast } = IC;
  const main = $('#checkout');
  const PROMOS = {
    AKWABA10: { type: 'pct', v: 10, label: '-10 %' }, IVOIRE15: { type: 'pct', v: 15, label: '-15 %' },
    REINE20: { type: 'pct', v: 20, label: '-20 %' }, LIVRAISON: { type: 'ship', label: 'Livraison offerte' }
  };
  const OUTSIDE = 'Hors Abidjan (intérieur du pays)';
  let promo = null, ship = 'std';

  function emptyState() {
    main.innerHTML = `<section class="notfound"><h1 class="display">Votre panier est vide</h1>
      <p class="sub">Ajoutez une perruque pour passer commande.</p><a class="btn btn--dark" href="boutique.html">Découvrir la boutique</a></section>`;
  }
  if (!IC.cart.length) { emptyState(); return; }

  const form = $('#coForm');
  $('#commune').innerHTML += D.communes.map(c => `<option>${esc(c)}</option>`).join('');

  const subtotal = () => IC.cartTotal();
  const discount = () => promo && promo.type === 'pct' ? Math.round(subtotal() * promo.v / 100) : 0;
  const outside = () => form.commune.value === OUTSIDE;
  function shipOptions() {
    const after = subtotal() - discount();
    const free = (promo && promo.type === 'ship') || after >= D.FREE_SHIP;
    return outside()
      ? [{ id: 'std', label: 'Transport 48h', sub: 'Yamoussoukro, Bouaké, San-Pédro, Daloa…', price: promo && promo.type === 'ship' ? 0 : 5000 }]
      : [{ id: 'std', label: 'Coursier 24h', sub: free ? 'Offerte 🎉' : `Offerte dès ${fcfa(D.FREE_SHIP)}`, price: free ? 0 : 2000 },
         { id: 'exp', label: 'Express 3h', sub: 'Commande avant 18h', price: 3500 },
         { id: 'shop', label: 'Retrait en salon', sub: 'Cocody Riviera 3 · essayage + pose offerte', price: 0 }];
  }
  const shipPrice = () => (shipOptions().find(o => o.id === ship) || shipOptions()[0]).price;

  let done = false;
  function render() {
    if (done) return;
    if (!IC.cart.length) { emptyState(); return; }
    const opts = shipOptions();
    if (!opts.find(o => o.id === ship)) ship = opts[0].id;
    $('#shipOpts').innerHTML = opts.map(o => `<label class="opt"><input type="radio" name="ship" value="${o.id}" ${o.id === ship ? 'checked' : ''}><b>${o.label}</b><small>${o.sub}</small><em>${o.price ? fcfa(o.price) : 'Gratuit'}</em></label>`).join('');
    // espèces impossible hors Abidjan
    const cash = $('#cashOpt input');
    cash.disabled = outside(); $('#cashOpt').classList.toggle('is-disabled', outside());
    if (outside() && cash.checked) form.querySelector('input[name="pay"]').checked = true;

    $('#sumItems').innerHTML = IC.cart.map(l => {
      const p = byId(l.id), c = p.colors.find(x => x.name === l.color) || p.colors[0];
      return `<div class="si"><span class="si__img"><img src="${IMG + c.imgs[0]}" alt=""><b>${l.q}</b></span>
        <div><b>${esc(p.name)}</b><small>${l.len}" · ${esc(l.color)}</small></div><span>${fcfa(priceFor(p, l.len) * l.q)}</span></div>`;
    }).join('');
    $('#tSub').textContent = fcfa(subtotal());
    $('#tDiscRow').hidden = !discount();
    $('#tDisc').textContent = '− ' + fcfa(discount());
    $('#tCode').textContent = promo ? `(${promo.code})` : '';
    $('#tShip').textContent = shipPrice() ? fcfa(shipPrice()) : 'Gratuite';
    const tot = $('#tTotal'); tot.textContent = fcfa(total());
    tot.classList.remove('flash'); void tot.offsetWidth; tot.classList.add('flash');
  }
  const total = () => subtotal() - discount() + shipPrice();

  function applyPromo(code, quiet) {
    code = (code || '').trim().toUpperCase();
    const msg = $('#promoMsg');
    if (!code) { promo = null; msg.textContent = ''; render(); return; }
    if (!PROMOS[code]) { msg.textContent = 'Code invalide.'; msg.className = 'promo__msg is-error'; return; }
    promo = { code, ...PROMOS[code] };
    msg.textContent = `Code ${code} appliqué : ${promo.label}`; msg.className = 'promo__msg is-ok';
    $('#promoForm').code.value = code;
    if (!quiet) toast(`Code <b>${code}</b> appliqué`);
    render();
  }
  $('#promoForm').addEventListener('submit', e => { e.preventDefault(); applyPromo(e.target.code.value); });
  const saved = store.get('ivoire_promo', null); if (saved) applyPromo(saved, true);

  form.addEventListener('change', e => {
    if (e.target.name === 'ship') ship = e.target.value;
    if (e.target.name === 'commune') ship = 'std';
    if (e.target.classList.contains('is-error')) validate(e.target);
    render();
  });
  form.phone.addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 10);
    e.target.value = d.replace(/(\d{2})(?=\d)/g, '$1 ');
  });
  IC.onCart(render);

  function validate(el) {
    let ok = true;
    if (el.name === 'name') ok = el.value.trim().length >= 2;
    if (el.name === 'phone') ok = /^(01|05|07|21|25|27)\d{8}$/.test(el.value.replace(/\D/g, ''));
    if (el.name === 'email') ok = !el.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
    if (el.name === 'commune') ok = !!el.value;
    if (el.name === 'address') ok = el.value.trim().length >= 3;
    if (el.name === 'cgv') ok = el.checked;
    (el.type === 'checkbox' ? el.parentElement : el).classList.toggle('is-error', !ok);
    return ok;
  }
  ['name', 'phone', 'email', 'commune', 'address'].forEach(n => form[n].addEventListener('blur', () => validate(form[n])));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = ['name', 'phone', 'email', 'commune', 'address', 'cgv'].map(n => form[n]);
    const bad = fields.filter(f => !validate(f));
    const msg = $('#formMsg');
    if (bad.length) {
      msg.textContent = bad.length > 1 ? 'Merci de compléter les champs en rouge.' : bad[0].name === 'phone' ? 'Vérifiez votre numéro : 10 chiffres, ex. 07 00 00 00 00.'
        : bad[0].name === 'cgv' ?'Merci d\'accepter les conditions générales de vente.' : 'Merci de compléter les champs en rouge.';
      (bad[0].type === 'checkbox' ? bad[0].parentElement : bad[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      bad[0].focus({ preventScroll: true });
      return;
    }
    msg.textContent = '';
    const btn = $('#placeOrder'); btn.disabled = true; btn.classList.add('is-loading'); btn.textContent = 'Validation…';
    setTimeout(() => confirmOrder(), 900);
  });

  function confirmOrder() {
    const now = new Date();
    const num = 'IVC-' + now.toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
    const pay = form.pay.value, shipO = shipOptions().find(o => o.id === ship);
    const lines = IC.cart.map(l => `• ${byId(l.id).name} (${l.len}", ${l.color}) x${l.q} — ${fcfa(priceFor(byId(l.id), l.len) * l.q)}`);
    const tot = total();
    const msgTxt = [`Bonjour IVOIRE & CO. 👋`, `Commande ${num}`, ...lines,
      promo ? `Code promo : ${promo.code}` : '', `Livraison : ${shipO.label} (${shipPrice() ? fcfa(shipPrice()) : 'gratuite'})`,
      `TOTAL : ${fcfa(tot)}`, `Paiement : ${pay}`, `Nom : ${form.name.value.trim()}`, `Tél : +225 ${form.phone.value}`,
      `Adresse : ${form.address.value.trim()}, ${form.commune.value}`].filter(Boolean).join('\n');
    const date = now.toLocaleDateString('fr-FR');
    store.set('ivoire_last_order', { num, total: tot, date });
    store.set('ivoire_promo', null);
    const recap = $('#sumItems').innerHTML;
    done = true;
    IC.clearCart();
    $('.steps').innerHTML = '<li class="done">Panier</li><li class="done">Livraison &amp; paiement</li><li class="on">Confirmation</li>';
    $('.checkout__grid').outerHTML = `
      <section class="confirm">
        <div class="confirm__check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg></div>
        <h1 class="display display--sm">Merci ${esc(form.name.value.trim().split(' ')[0])} !</h1>
        <p class="sub">Votre commande <b>${num}</b> est enregistrée. Nous vous appelons au <b>+225 ${esc(form.phone.value)}</b> pour confirmer la livraison${pay.includes('livraison') ? '' : ` et vous envoyer la demande de paiement ${esc(pay)}`}.</p>
        <div class="confirm__box"><div class="summary__items">${recap}</div>
          <dl class="totals"><div class="grand"><dt>Total</dt><dd>${fcfa(tot)}</dd></div></dl></div>
        <div class="confirm__btns">
          <a class="btn btn--wa" href="https://wa.me/${D.WHATSAPP}?text=${encodeURIComponent(msgTxt)}" target="_blank" rel="noopener">${IC.ICON.wa} Envoyer ma commande sur WhatsApp</a>
          <a class="btn btn--outline" href="boutique.html">Continuer mes achats</a>
        </div>
      </section>`;
    scrollTo({ top: 0, behavior: 'smooth' });
  }
  render();
})();
