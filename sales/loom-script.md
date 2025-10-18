# Script Loom — Consent Mode Basic (60-90 s)

1. **Intro (0-10 s)**
   - Bonjour, je suis [Nom], lead Consent Mode. Aujourd hui je vous montre comment nous alignons <CMP> et Consent Mode Basic.

2. **Etat initial (10-25 s)**
   - Ouvrir la page demo : bannière visible, aucune requête GA/Ads dans la console réseau (`before = 0`).
   - Souligner que GTM envoie `consent: denied` pour tous les stores.

3. **Action utilisateur (25-45 s)**
   - Cliquer sur « Accepter » dans la bannière <CMP>.
   - Montrer le `window.dataLayer` avec l update et l event `consent-granted`.

4. **Résultat (45-65 s)**
   - Revenir au réseau : requêtes GA4 / Ads déclenchées (`after = OK`).
   - Ouvrir DebugView pour illustrer le `page_view`.

5. **Offre & SLA (65-80 s)**
   - Rappeler : setup livré en 48 h, support 14 jours, preuve d audit CSV.
   - Prix : 600 € setup, 300 €/mois MCO couvrant audit recurrent, support CMP et rapports.

6. **Call-to-action (80-90 s)**
   - Inviter à booker le go-live ou poser des questions. Mentionner le contact support.
