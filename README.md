# IVOIRE & CO. — Perruques de luxe à Abidjan

Site vitrine et boutique (front-end statique) d'une marque de perruques en cheveux vierges 100 % humains, pensée pour la Côte d'Ivoire : prix en FCFA, paiement Orange Money / MTN MoMo / Wave / Moov, livraison 24h à Abidjan, commande finalisée sur WhatsApp.

## Pages

| Page | Fichier |
|---|---|
| Accueil (héro vidéo, meilleures ventes, produit à la une, l'édit, avis, jeu) | `index.html` |
| Boutique (filtres texture / couleur, tri) | `boutique.html` |
| Détail produit (`?id=…&couleur=…&longueur=…`) | `produit.html` |
| Commande (livraison, paiement, codes promo, confirmation) | `commande.html` |
| Informations (contact, livraison, retours, FAQ, CGV) | `infos.html` |

## Structure

```
assets/
  css/style.css    styles de base et sections de l'accueil
  css/pages.css    composants partagés, pages, animations
  js/data.js       catalogue : produits, couleurs, longueurs, prix, avis, communes
  js/core.js       en-tête, pied de page, panier, favoris, recherche, transitions, module d'achat
  js/home.js       accueil
  js/product.js    page produit
  js/shop.js       boutique
  js/checkout.js   commande
  img/  video/     médias (Unsplash et Pexels, licences gratuites)
```

Aucune dépendance ni étape de build : ouvrir `index.html` via un serveur local (WampServer, `python -m http.server`, etc.).

## À personnaliser avant la mise en production

- Numéro WhatsApp : `WHATSAPP` dans `assets/js/data.js` (et liens `wa.me` dans `boutique.html`, `infos.html`)
- Adresse du salon et textes légaux dans `infos.html`
- Aucun paiement n'est encaissé par le site : la commande est envoyée sur WhatsApp.

## Crédits médias

Photos : [Unsplash](https://unsplash.com) — Vidéos : [Pexels](https://www.pexels.com) (licences libres d'utilisation).
