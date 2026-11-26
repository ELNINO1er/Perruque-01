/* IVOIRE & CO. — catalogue partagé par toutes les pages */
window.IC_DATA = (function () {
  const C = {
    noir: { name: 'Noir naturel', hex: '#0d0a09' },
    choco: { name: 'Chocolat', hex: '#4a2412' },
    caramel: { name: 'Caramel ombré', hex: '#9a6131' },
    miel: { name: 'Miel blond', hex: '#c9995a' },
    platine: { name: 'Blond platine', hex: '#e8dcc6' },
    cuivre: { name: 'Cuivré', hex: '#a2441c' },
    bordeaux: { name: 'Bordeaux', hex: '#6b1426' }
  };
  const col = (key, imgs) => ({ key, ...C[key], imgs });

  const products = [
    {
      id: 'cocody-lisse', name: 'La Cocody Lisse', price: 175000, tag: 'BEST-SELLER',
      texture: 'Lisse', lace: 'Lace frontale HD 13x4', density: '180 %', cat: 'lisse',
      lengths: [18, 22, 26, 30], rating: 4.9, count: 214,
      short: 'Lisse soyeux, raie libre, mouvement naturel.',
      desc: "Notre best-seller. Un lisse soyeux et léger qui bouge comme vos propres cheveux. La lace frontale HD 13x4 permet une raie libre et une ligne frontale invisible, même sous le soleil d'Abidjan.",
      colors: [col('noir', ['p-lisse.jpg', 'hero-kente.jpg', 'p-mannequin.jpg']), col('miel', ['c-miel.jpg']), col('platine', ['c-platine-1.jpg', 'c-platine-2.jpg'])]
    },
    {
      id: 'riviera-wave', name: 'La Riviera Body Wave', price: 189000,
      texture: 'Body wave', lace: 'Lace closure HD 5x5', density: '200 %', cat: 'ondule',
      lengths: [18, 22, 26, 30], rating: 4.8, count: 167, video: 'hero-droite.mp4',
      short: 'Ondulations amples et volume glamour.',
      desc: "Des ondulations amples, un volume glamour et un rendu « sortie de salon » qui dure. Closure HD 5x5 pré-épilée, prête à poser en moins de 20 minutes.",
      colors: [col('noir', ['p-wave.jpg', 't-3.jpg']), col('caramel', ['c-caramel-1.jpg', 'c-caramel-2.jpg']), col('choco', ['c-choco-1.jpg'])]
    },
    {
      id: 'bob-plateau', name: 'Le Bob Plateau', price: 98000, old: 120000, tag: '-18 %',
      texture: 'Bob lisse', lace: 'Lace frontale HD 13x4', density: '150 %', cat: 'court',
      lengths: [10, 12, 14], rating: 4.9, count: 98,
      short: 'Le carré net de la working girl du Plateau.',
      desc: "Le carré net et précis de la working girl du Plateau. Coupe droite au millimètre, pointes épaisses, se coiffe en 5 minutes le matin.",
      colors: [col('noir', ['p-bob.jpg', 'p-wax.jpg']), col('platine', ['c-platine-3.jpg'])]
    },
    {
      id: 'bassam-deep', name: 'La Bassam Deep Wave', price: 165000,
      texture: 'Deep wave', lace: 'Lace frontale HD 13x4', density: '200 %', cat: 'boucle',
      lengths: [18, 22, 26, 30], rating: 4.8, count: 142, video: 'hero-gauche.mp4',
      short: 'Boucles profondes, rebond longue durée.',
      desc: "Des boucles profondes et définies qui rebondissent comme les vagues de Grand-Bassam. Les boucles reviennent naturellement après chaque lavage.",
      colors: [col('noir', ['p-deep.jpg', 'c-choco-4.jpg']), col('choco', ['c-choco-2.jpg']), col('cuivre', ['c-cuivre-1.jpg'])]
    },
    {
      id: 'assinie-kinky', name: "L'Assinie Kinky Curl", price: 155000, tag: 'NOUVEAU',
      texture: 'Kinky curly', lace: 'Lace frontale HD 13x4', density: '180 %', cat: 'boucle',
      lengths: [16, 20, 24], rating: 4.9, count: 76, video: 'signature.mp4',
      short: 'La texture de vos cheveux naturels.',
      desc: "Une texture kinky qui imite à la perfection les cheveux naturels afro. Volume généreux, ligne frontale avec baby hair, pour un look 100 % authentique.",
      colors: [col('noir', ['p-kinky.jpg', 't-4.jpg']), col('cuivre', ['c-cuivre-2.jpg', 'c-cuivre-3.jpg']), col('bordeaux', ['c-bordeaux.jpg'])]
    },
    {
      id: 'signature-30', name: 'La Signature Lisse 30"', price: 245000, tag: 'PREMIUM',
      texture: 'Lisse extra-long', lace: 'Full lace HD', density: '250 %', cat: 'lisse',
      lengths: [26, 30, 34], rating: 5.0, count: 41,
      short: 'Full lace, longueur spectaculaire.',
      desc: "Notre pièce d'exception : full lace HD, densité 250 %, longueur spectaculaire. Se porte en queue de cheval haute, en chignon ou détachée.",
      colors: [col('noir', ['p-mannequin.jpg', 'p-lisse.jpg']), col('choco', ['p-brune.jpg']), col('miel', ['c-miel.jpg'])]
    },
    {
      id: 'marcory-chocolat', name: 'La Marcory Chocolat', price: 179000,
      texture: 'Lisse teinté', lace: 'Lace frontale HD 13x4', density: '180 %', cat: 'lisse',
      lengths: [18, 22, 26], rating: 4.7, count: 63,
      short: 'Un brun chocolat chaud qui illumine le teint.',
      desc: "Un brun chocolat chaud qui illumine toutes les carnations. Teinte réalisée à la main, sans décoloration agressive : les cheveux restent doux et brillants.",
      colors: [col('choco', ['p-brune.jpg', 'c-choco-3.jpg']), col('noir', ['p-mannequin.jpg'])]
    },
    {
      id: 'yop-waves', name: 'La Yopougon Waves', price: 139000,
      texture: 'Loose wave', lace: 'Lace closure HD 5x5', density: '180 %', cat: 'ondule',
      lengths: [18, 20, 24], rating: 4.8, count: 118,
      short: 'Vagues légères pour tous les jours.',
      desc: "Des vagues légères et faciles à vivre, idéales au quotidien comme en soirée à Yop City. Excellent rapport qualité-prix.",
      colors: [col('noir', ['p-yop.jpg', 't-2.jpg']), col('caramel', ['c-caramel-2.jpg']), col('choco', ['c-choco-4.jpg'])]
    }
  ];

  const reviews = [
    { img: 't-1.jpg', name: 'Aya K.', city: 'Cocody', prod: 'cocody-lisse', text: "Je l'ai portée au mariage de ma cousine à Bingerville, tout le monde pensait que c'étaient mes cheveux. La lace a fondu direct, même avec la chaleur !" },
    { img: 't-2.jpg', name: 'Mariam T.', city: 'Marcory', prod: 'riviera-wave', text: 'Le volume est fou et tellement naturel. Livrée en moins de 24h, payée avec Wave. Je recommande les yeux fermés.' },
    { img: 't-3.jpg', name: 'Adjoua B.', city: 'Yamoussoukro', prod: 'yop-waves', text: "Reçue en 48h à Yamoussoukro. Les cheveux sont doux, aucune odeur, aucun nœud après trois semaines. Qualité IVOIRE & CO. !" },
    { img: 't-4.jpg', name: 'Fatou D.', city: 'Plateau', prod: 'assinie-kinky', text: "Enfin une kinky qui ressemble à mes vrais cheveux. Ma styliste du Plateau était bluffée. Je reviens pour la Bassam." },
    { img: 't-5.jpg', name: 'Christelle N.', city: 'Riviera 2', prod: 'bassam-deep', text: 'Service client au top sur WhatsApp, elles m’ont conseillée pour la densité. Les boucles tiennent même après le lavage.' }
  ];

  const communes = ['Abobo', 'Adjamé', 'Anyama', 'Attécoubé', 'Bingerville', 'Cocody', 'Koumassi', 'Marcory', 'Plateau', 'Port-Bouët', 'Songon', 'Treichville', 'Yopougon', 'Grand-Bassam', 'Hors Abidjan (intérieur du pays)'];

  return { products, reviews, communes, LENGTH_STEP: 15000, FREE_SHIP: 100000, WHATSAPP: '2250700000000' };
})();
