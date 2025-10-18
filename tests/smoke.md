# Smoke Test — Consent Mode Basic

## 1. Demo locale : verification `before = 0 / after = OK`
1. Lancer la demo : `npm run demo` puis ouvrir http://localhost:5173.
2. Ouvrir l onglet Network (filtre sur `collect`, `gtag`, `doubleclick`). Effacer les logs.
3. Sans interaction, confirmer qu aucune requete GA/Ads n apparait (`before = 0`).
4. Dans la console, executer `window.dataLayer` pour verifier `consent` = `denied`.
5. Cliquer sur « Accepter » dans la bannière CMP.
6. Attendre 2-3 s, rafraichir le filtre : des requetes GA4/Ads doivent apparaitre (`after = OK`).
7. Valider que `window.dataLayer` contient l event `consent-granted`.
8. Capturer les 3 preuves : bannière, console log `GA4 page_view emitted after consent`, dataLayer avant/apres.

## 2. Audit batch : domains.txt (10 domaines)
1. Editer `domains.txt` (10 domaines, un par ligne).
2. Executer `npm run audit`.
3. Ouvrir `consent_audit.csv` et verifier que le ratio `flag = OPPORTUNITY` >= 60% (>= 6 domaines sur l echantillon smoke).
4. En cas d erreurs, examiner `consent_audit.log` et ajuster les selecteurs CMP si necessaire.

## 3. Erreurs frequentes & correctifs rapides
- **Playwright / Chromium non installe** : lancer `npm install` puis `npx playwright install chromium`.
- **CMP introuvable** (`CMP accept control not found`) : ajouter le selecteur dans `CMP_SELECTORS` ou attendre plus longtemps (modifier `findAcceptLocator`).
- **Requetes avant consentement** : verifier les balises GTM (trigger sur `consent_update`) et que `gtm.js` applique bien `consent default denied`.
- **Audit lent (> 5 min)** : reduire le nombre de domaines, augmenter le timeout CLI ou lancer `node tools/audit-consent.mjs` directement.
- **CSV vide** : s assurer que `domains.txt` contient des domaines valides et que le script termine sans exception (voir `consent_audit.log`).
