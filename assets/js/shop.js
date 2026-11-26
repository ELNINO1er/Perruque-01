/* IVOIRE & CO. — boutique */
(function () {
  const { $, $$, D, card, reveal, esc } = window.IC;
  const params = new URLSearchParams(location.search);
  const state = { cat: params.get('cat') || 'all', color: params.get('couleur') || '', sort: params.get('tri') || 'pop', q: params.get('q') || '' };
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // pastilles couleur uniques
  const colors = [];
  D.products.forEach(p => p.colors.forEach(c => { if (!colors.find(x => x.key === c.key)) colors.push(c); }));
  $('#colorFilter').innerHTML = colors.map(c => `<button class="mini-swatch mini-swatch--lg" data-fcolor="${c.key}" style="--c:${c.hex}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`).join('');

  function render() {
    let list = D.products.filter(p =>
      (state.cat === 'all' || p.cat === state.cat) &&
      (!state.color || p.colors.some(c => c.key === state.color)) &&
      (!state.q || norm([p.name, p.texture, p.short, p.cat, ...p.colors.map(c => c.name)].join(' ')).includes(norm(state.q))));
    if (state.sort === 'asc') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'desc') list.sort((a, b) => b.price - a.price);
    if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    if (state.sort === 'pop') list.sort((a, b) => b.count - a.count);

    $$('#catChips button').forEach(b => b.classList.toggle('is-on', b.dataset.cat === state.cat));
    $$('[data-fcolor]').forEach(b => b.classList.toggle('is-on', b.dataset.fcolor === state.color));
    $('#sort').value = state.sort;
    const cname = state.color ? colors.find(c => c.key === state.color).name : '';
    $('#shopCount').innerHTML = `${list.length} perruque${list.length > 1 ? 's' : ''}` +
      (state.q ? ` pour « ${esc(state.q)} »` : '') + (cname ? ` · ${esc(cname)}` : '') +
      ((state.q || state.color || state.cat !== 'all') ? ' <button class="link-btn" id="resetF">Réinitialiser</button>' : '');

    const grid = $('#shopGrid');
    grid.classList.add('is-fading');
    setTimeout(() => {
      grid.innerHTML = list.length ? list.map(p => {
        // si un filtre couleur est actif, la carte montre directement cette couleur
        if (!state.color) return card(p);
        const i = p.colors.findIndex(c => c.key === state.color);
        const html = card({ ...p, colors: [p.colors[i], ...p.colors.filter((_, k) => k !== i)] });
        return html.replace(`href="produit.html?id=${p.id}"`, `href="produit.html?id=${p.id}&couleur=${state.color}"`);
      }).join('') : `<div class="empty"><p>Aucune perruque ne correspond à ces filtres.</p><button class="btn btn--dark btn--sm" id="resetF2">Tout afficher</button></div>`;
      grid.classList.remove('is-fading');
      reveal('#shopGrid .card', 70);
      const r = $('#resetF') || $('#resetF2'); [$('#resetF'), $('#resetF2')].forEach(b => b && (b.onclick = reset));
    }, 180);

    const u = new URL(location.href);
    ['cat', 'couleur', 'tri', 'q'].forEach(k => u.searchParams.delete(k));
    if (state.cat !== 'all') u.searchParams.set('cat', state.cat);
    if (state.color) u.searchParams.set('couleur', state.color);
    if (state.sort !== 'pop') u.searchParams.set('tri', state.sort);
    if (state.q) u.searchParams.set('q', state.q);
    history.replaceState(null, '', u);
  }
  function reset() { state.cat = 'all'; state.color = ''; state.q = ''; render(); }

  $('#catChips').onclick = e => { const b = e.target.closest('button'); if (b) { state.cat = b.dataset.cat; render(); } };
  $('#colorFilter').onclick = e => { const b = e.target.closest('[data-fcolor]'); if (b) { state.color = state.color === b.dataset.fcolor ? '' : b.dataset.fcolor; render(); } };
  $('#sort').onchange = e => { state.sort = e.target.value; render(); };
  render();
  reveal('.shop-hero__text > *, .cta-band > *', 120);
})();
