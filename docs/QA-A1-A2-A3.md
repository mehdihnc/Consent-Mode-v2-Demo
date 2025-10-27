# QA Consent Mode Basic - Scenarios A1 / A2 / A3

## A1 - Avant (refus implicite)
- Ouvrir http://localhost:5173 (serveur `npm run demo`).
- DevTools > Network, filtrer sur `collect`, `gtag`, `analytics`, `doubleclick`.
- Rafraichir la page et confirmer **0 requete** GA/Ads tant que la banniere CMP est visible.
- Console : executer `window.dataLayer` et verifier `consent` = `denied`.
- Capturer `proof_A1.png` : banniere + Network vide.

## A2 - Action (clic Accepter)
- Cliquer sur le bouton "Accepter" de la banniere CMP.
- Observer dans la console l event `consent-granted` et le message "GA4 page_view emitted after consent".
- Capturer `proof_A2.png` : bouton clic + message console.

## A3 - Apres consentement
- Rester dans Network, verifier l apparition des requetes GA4 (`collect`) ou Ads.
- GA4 > `Admin` > `Affichage des donnees` > `DebugView` (debug active via console ou extension).
- Confirmer la presence du `page_view` dans DebugView avec timestamp recent.
- Capturer `proof_A3.png` : DebugView montrant l evenement + Network avec requetes apres accord.
