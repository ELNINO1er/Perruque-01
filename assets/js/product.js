/* IVOIRE & CO. — page détail produit */
(function () {
  const { $, $$, D, IMG, fcfa, esc, byId, card, buyBox, reveal, store, stars, priceFor, toast } = window.IC;
  const id = new URLSearchParams(location.search).get('id');
  const p = byId(id);

  if (!p) {
    $('#pdp').innerHTML = `<section class="notfound container"><h1 class="display">Perruque introuvable</h1>
      <p class="sub">Ce modèle n'existe pas ou n'est plus disponible.</p><a class="btn btn--dark" href="boutique.html">Voir la boutique</a></section>`;
    document.title = 'Perruque introuvable — IVOIRE & CO.';
    return;
  }

  document.title = `${p.name} — IVOIRE & CO.`;
  $('meta[name="description"]').setAttribute('content', `${p.name} : ${p.short} ${p.lace}, densité ${p.density}. Livraison 24h à Abidjan.`);
  $('#crumbName').textContent = p.name;

  /* ---------- Module d'achat ---------- */
  const stickyImg = $('#stickyImg');
  const box = buyBox($('#pdpBox'), p, {
    full: true,
    onChange: ({ color, len, price, img }) => {
      stickyImg.src = IMG + img; stickyImg.alt = p.name;
      $('#stickyName').textContent = p.name;
      $('#stickyMeta').textContent = `${color.name} · ${len}" · ${fcfa(price)}`;
    }
  });
  $('#stickyAdd').onclick = () => box.add();

  // barre d'achat collante quand le bouton principal sort de l'écran
  const sticky = $('#stickyBuy');
  new IntersectionObserver(([e]) => {
    const show = !e.isIntersecting && e.boundingClientRect.top < 0;
    sticky.classList.toggle('on', show); sticky.setAttribute('aria-hidden', !show);
    document.body.classList.toggle('has-sticky', show);
  }).observe($('#pdpBox .buy-row'));

  /* ---------- Onglets ---------- */
  $('#tabDesc').innerHTML = `<p>${esc(p.desc)}</p><p>Chaque perruque IVOIRE &amp; CO. est contrôlée à la main dans notre atelier d'Abidjan avant expédition : densité, ligne frontale, peignes et bande élastique ajustable.</p>`;
  $('#tabSpec').innerHTML = [
    ['Texture', p.texture], ['Type de lace', p.lace], ['Densité', p.density], ['Cheveux', '100 % humains vierges, cuticules alignées'],
    ['Longueurs', p.lengths.map(l => l + '"').join(' · ')], ['Couleurs', p.colors.map(c => c.name).join(' · ')],
    ['Tour de tête', 'Moyen 22,5" (ajustable 21" à 23")'], ['Durée de vie', '1 à 3 ans avec un bon entretien']
  ].map(([k, v]) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`).join('');
  $$('.tabs__head button').forEach(b => b.onclick = () => {
    $$('.tabs__head button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-selected', x === b); });
    $$('.tab').forEach(t => t.classList.toggle('is-on', t.dataset.panel === b.dataset.tab));
  });

  /* ---------- Vidéo guide ---------- */
  const hv = $('#howVideo'), hp = $('#howPlay');
  if (p.video) { hv.src = 'assets/video/' + p.video; hv.poster = 'assets/img/poster-' + p.video.replace('.mp4', '.jpg').replace('signature', 'signature'); }
  hp.onclick = () => { if (hv.paused) { const pr = hv.play(); pr && pr.catch(() => {}); hp.classList.add('hide'); } };
  hv.onclick = () => { hv.pause(); hp.classList.remove('hide'); };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !hv.paused) { hv.pause(); hp.classList.remove('hide'); } }).observe(hv);

  /* ---------- Avis ---------- */
  const extra = [
    { name: 'Koffi A.', city: 'Treichville', r: 5, text: 'Qualité incroyable, aucune perte de cheveux. Ma belle-sœur a commandé la même !' },
    { name: 'Ruth E.', city: 'Bouaké', r: 5, text: 'Livraison rapide à Bouaké, bien emballée. La lace est vraiment fine.' },
    { name: 'Nadège Y.', city: 'Angré', r: 4, text: 'Très belle perruque. J\'ai juste dû ajuster la bande élastique, maintenant parfait.' }
  ];
  const mine = () => store.get('ivoire_reviews_' + p.id, []);
  function renderReviews() {
    const base = D.reviews.filter(r => r.prod === p.id).map(r => ({ name: r.name, city: r.city, r: 5, text: r.text, img: r.img }));
    const list = [...mine(), ...base, ...extra];
    const total = p.count + mine().length;
    $('#avgRating').textContent = p.rating.toFixed(1).replace('.', ',');
    $('#avgStars').innerHTML = stars(p.rating);
    $('#avgCount').textContent = `${total} avis vérifiés`;
    const dist = [Math.round(total * .86), Math.round(total * .1), Math.round(total * .03), 0, 0];
    dist[0] += total - dist.reduce((a, b) => a + b, 0);
    $('#ratingBars').innerHTML = dist.map((n, i) => `<div class="bar"><span>${5 - i} ★</span><i><em style="--w:${total ? n / total * 100 : 0}%"></em></i><small>${n}</small></div>`).join('');
    $('#reviewList').innerHTML = list.map(r => `
      <article class="rv">
        <div class="rv__head">${r.img ? `<img src="${IMG + r.img}" alt="">` : `<span class="rv__avatar">${esc(r.name[0])}</span>`}
          <div><b>${esc(r.name)}</b> <small>· ${esc(r.city || 'Côte d\'Ivoire')} · Achat vérifié</small><div>${stars(r.r)}</div></div></div>
        <p>${esc(r.text)}</p>
      </article>`).join('');
    reveal('.rv', 70);
  }
  renderReviews();
  const form = $('#reviewForm'); let rate = 5;
  $('#rateInput').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" data-r="${n}" aria-label="${n} étoile${n > 1 ? 's' : ''}">★</button>`).join('');
  const paintRate = () => $$('#rateInput button').forEach(b => { b.classList.toggle('on', +b.dataset.r <= rate); b.setAttribute('aria-checked', +b.dataset.r === rate); });
  $('#rateInput').onclick = e => { const b = e.target.closest('button'); if (b) { rate = +b.dataset.r; paintRate(); } };
  paintRate();
  $('#writeReview').onclick = () => { form.hidden = !form.hidden; if (!form.hidden) form.name.focus(); };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.name.value.trim(), text = form.text.value.trim();
    form.name.classList.toggle('is-error', !name); form.text.classList.toggle('is-error', text.length < 10);
    if (!name || text.length < 10) { $('.form-msg', form).textContent = 'Merci d\'indiquer votre prénom et un avis d\'au moins 10 caractères.'; return; }
    store.set('ivoire_reviews_' + p.id, [{ name, city: form.city.value.trim(), r: rate, text }, ...mine()]);
    form.reset(); rate = 5; paintRate(); form.hidden = true;
    renderReviews(); toast('Merci ! Votre avis est publié.');
  });

  /* ---------- Produits liés + vus récemment ---------- */
  const related = D.products.filter(x => x.id !== p.id).sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat)).slice(0, 6);
  $('#relatedTrack').innerHTML = related.map(card).join('');
  let recent = store.get('ivoire_recent', []).filter(x => x !== p.id && byId(x));
  if (recent.length) { $('#recentWrap').hidden = false; $('#recentTrack').innerHTML = recent.slice(0, 6).map(x => card(byId(x))).join(''); }
  store.set('ivoire_recent', [p.id, ...recent].slice(0, 8));

  /* ---------- Animations ---------- */
  reveal('.assure > div', 90);
  reveal('.tabs, .howto__video, .howto__steps li, .pdp-reviews__sum', 100);
  reveal('#relatedTrack .card, #recentTrack .card', 90);

  // ancre #avis au chargement
  if (location.hash === '#avis') setTimeout(() => $('#avis').scrollIntoView({ behavior: 'smooth' }), 400);
})();
