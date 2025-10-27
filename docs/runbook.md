# Runbook Consent Mode Basic

1. **Installer les dependances (5 min)**
   - `npm install`
   - `npx playwright install chromium`
   - `npm run demo` pour lancer la demo locale (laisser tourner).

2. **Activer DebugView (5 min)**
   - GA4 > `Admin` > `Affichage des donnees` > `DebugView`.
   - Dans la page demo, console : `window.gtag('set','debug_mode', true);` (ou activer l extension Google Analytics Debugger).

3. **Capturer A1 / A2 / A3 (15 min)**
   - Suivre `docs/QA-A1-A2-A3.md`.
   - Enregistrer `proof_A1.png`, `proof_A2.png`, `proof_A3.png`.
   - Inserer les captures dans le rapport (`docs/report-template.md`).

4. **Audit 10 domaines (10 min)**
   - Verifier / mettre a jour `domains.txt` (10 lignes).
   - `npm run audit`.
   - Controler `consent_audit.csv` (>=60% OPPORTUNITY) et `consent_audit.log`.

5. **Livrables commerciaux (10 min)**
   - Completer `sales/sow-onepage.md` avec les coordonnees client.
   - Ajuster `sales/pricing.md` si besoin et generer le lien de paiement (outil billing interne).
   - Preparer le paquet prospect (ordre : CSV, captures, rapport, SOW, pricing, tools/README).
