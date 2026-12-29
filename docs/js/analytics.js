/*
 * Mesure d'audience C'Réussite — Umami, sans cookie (cookieless).
 * Umami ne dépose aucun cookie et ne fait aucun suivi publicitaire :
 * exempté de consentement (pas de bandeau à afficher).
 *
 * ┌─ À RENSEIGNER par Camille (une seule valeur) ──────────────────────────┐
 * │ 1. Créer un compte gratuit sur https://cloud.umami.is (offre Hobby).   │
 * │ 2. Ajouter le site « c-reussite.fr ».                                   │
 * │ 3. Ouvrir Settings → Websites → (le site) → « Edit » : copier          │
 * │    le « Website ID » et le coller ci-dessous.                           │
 * └────────────────────────────────────────────────────────────────────────┘
 */
(function () {
  var WEBSITE_ID = 'bd67bd76-3854-4db8-a062-c04333959e7a'; // Website ID Umami (c-reussite.fr)

  // dataLayer reste défini pour que les pushs existants (begin_checkout,
  // generate_lead, purchase) ne plantent pas, même sans ID configuré.
  window.dataLayer = window.dataLayer || [];

  // Traduit un événement dataLayer en événement Umami, nom du produit inclus.
  function toUmami(o) {
    if (!o || !o.event || !window.umami) return;
    if (o.event === 'generate_lead') {
      umami.track('generate_lead', { lead_type: o.lead_type || 'lead', product: o.product_id || '' });
    } else if (o.event === 'begin_checkout' || o.event === 'purchase') {
      var ec = o.ecommerce || {};
      var item = (ec.items && ec.items[0]) || {};
      var name = item.item_name || '';
      var value = ec.value || item.price || 0;
      if (o.event === 'purchase') {
        umami.track('purchase', { product: name, value: value, transaction_id: ec.transaction_id || '' });
      } else {
        umami.track('begin_checkout', { product: name, value: value });
      }
    }
  }

  var realPush = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = function () {
    for (var i = 0; i < arguments.length; i++) {
      try { toUmami(arguments[i]); } catch (e) { /* ne jamais casser la page */ }
    }
    return realPush.apply(null, arguments);
  };

  // Pas d'ID configuré : aucune mesure, aucun cookie, aucune requête.
  if (!WEBSITE_ID) return;

  // Script Umami : pages vues automatiques, sans cookie.
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://cloud.umami.is/script.js';
  s.setAttribute('data-website-id', WEBSITE_ID);
  document.head.appendChild(s);
})();
