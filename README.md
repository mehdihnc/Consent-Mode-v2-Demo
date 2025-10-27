# Consent Mode v2 Basic

Projet minimal pour servir des ressources statiques avec un serveur local sur le port 5173.

## Prerequis
- Node.js 18 ou version ulterieure.

## Installation
```bash
npm install
```

## Demarrer la demo
```bash
npm run demo
```

Ouvrez ensuite http://localhost:5173 pour afficher la page et simuler un parcours utilisateur.

## Scripts npm
- `npm run demo` : lance le serveur statique local (`serve`) sur le port 5173 pour la demo CMP + Consent Mode.
- `npm run audit` : execute l audit batch Playwright, lit `domains.txt`, genere `consent_audit.csv` / `consent_audit.log` et affiche le CSV.
- `npm run proof` : rappelle les trois captures a fournir (`before = 0`, `after = OK`, dataLayer) ainsi que l export JSON du conteneur GTM.

## Flux de consentement
- `gtm.js` charge un `dataLayer`, applique un consentement par defaut "denied" et expose `updateConsent` / `resetConsent`.
- La banniere CMP de `index.html` appelle ces fonctions sur clic Accepter ou Refuser.
- `ga4.js` attend l'evenement de consentement pour emettre un unique `page_view`.

## Hardening
- Verifier l'ordre de chargement `gtm.js` -> CMP mock -> `ga4.js` avant chaque mise en production (controle HTML / Lighthouse).
- Ajuster les timeouts reseau (`page.goto`, `waitForLoadState`) si les domaines smoke prennent >30 s ou si des redirections longues apparaissent.
- Enrichir la liste `CMP_SELECTORS` avec les variantes locales (Didomi, OneTrust, Axeptio, Cookiebot) et capitaliser les retours d audit.
- Conserver une journalisation minimale (`consent_audit.log`) et respecter les codes de sortie (`0` = OK, `1` = absence de domaines, autres erreurs loggees).

### Ameliorations optionnelles (J+7)
1. Export automatise du conteneur GTM en JSON et archivage dans `/docs`.
2. Capture des metriques de latence (duree avant premier consent, temps entre clic et requete GA4) pour chaque domaine.
3. Integration d une deuxieme CMP de test (ex. Axeptio) pour comparer les selecteurs et valider la compatibilite multi-fournisseurs.

## DebugView
1. Ouvrir GA4 > `Admin` > `Affichage des donnees` > `DebugView`.
2. **Activer le debug (console)** : dans la page demo, ouvrir la console et executer `window.gtag('set','debug_mode', true);` (restera actif pour l onglet courant).
3. **Alternative extension** : installer l extension Chrome/Firefox Google Analytics Debugger, l activer puis rafraichir la page.
4. Revenir dans DebugView : verifier que la session locale apparait avec l evenement `page_view` apres consentement.
5. Critere : aucun hit avant consent (`before = 0`), event `page_view` visible apres clic Accepter, timestamp coherent.

## Captures a realiser
- Banniere CMP visible avant toute interaction, avec les boutons Accepter et Refuser.
- Console du navigateur montrant le message "GA4 page_view emitted after consent" apres clic sur Accepter.
- Eventuelle capture du `dataLayer` (onglet Variables dans Tag Assistant ou console `window.dataLayer`) avant et apres acceptation.

## Structure
- `public/` : fichiers statiques exposes tels que `index.html`, `gtm.js`, `ga4.js`.
- `package.json` : manifeste npm et scripts disponibles.
