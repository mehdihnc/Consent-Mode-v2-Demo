# Rapport Consent Mode v2 — Template

## Page 1

### Resume
- Site :
- CMP :
- ID GA4 :
- Date :
- Objectif du test :
- Resultat global :

### Methode
1. Contexte et configuration :
2. Scenarios testes :
3. Outils de verification :

### Tableau PASS/FAIL
| Test | Statut (PASS/FAIL) | Notes |
| --- | --- | --- |
| Defaults "denied" avant consent |  |  |
| Update consent declenche (`consent-granted`) |  |  |
| Page_view GA4 apres accord |  |  |
| Tags Ads autorises apres consentement |  |  |
| Ordre de chargement GTM -> CMP -> GA4 |  |  |

<div style="page-break-after: always;"></div>

## Page 2

### Preuves (3 captures)
1. `proof_A1.png` : banniere CMP visible + Network vide (avant consent).
2. `proof_A2.png` : clic Accepter + console `consent-granted`.
3. `proof_A3.png` : DebugView `page_view` + requetes reseau apres accord.

### Next Steps
- Action 1 :
- Action 2 :
- Action 3 :

### Specifications - Batch Audit Script
- Objectif : analyser automatiquement le comportement Consent Mode basique sur une liste de domaines.

#### Entrees
- Fichier `domains.txt` partage dans le repertoire de travail.
- Un domaine par ligne, sans prefixe de protocole. Les lignes vides ou commentaires (`#`) sont ignores.

#### Sortie
- Fichier CSV `consent_audit.csv` contenant les colonnes `domain,before,after,flag`.
- Les colonnes `before` et `after` representent le nombre de requetes reseau associees a GA/Ads respectivement avant et apres clic.
- `flag` est positionne sur `OPPORTUNITY`, `LOW` ou `ERROR` selon les regles ci-dessous.

#### Flux de traitement
1. Charger la liste des domaines depuis `domains.txt`.
2. Pour chaque domaine :
   - Construire l URL cible `https://<domaine>` et ignorer les redirections invalides (timeout > 30 s ou code HTTP >= 500 en erreur).
   - Ouvrir la page dans un navigateur automatisable (ex. Playwright ou Puppeteer) en mode headless.
   - Surveiller toutes les requetes reseau emises avant toute interaction.
   - Compter les requetes correspondant a GA/Ads (pattern gtag, collect, analytics, doubleclick, gads, googletagservices, etc.) et stocker la valeur dans `before`.
   - Tenter un clic sur le bouton d acceptation via une liste de selecteurs CMP usuels (ex. `[data-cmp-accept]`, `.cmp-accept`, `button[title*="Accepter"]`, `#acceptAll`, etc.). Faire jusqu a 5 tentatives avec des attentes de 2 s entre chacune.
   - Si aucun des selecteurs ne correspond, consigner `ERROR` pour le domaine et passer au suivant.
   - Apres clic, attendre au maximum 10 s pour l execution des scripts puis recompter les requetes GA/Ads supplementaires et stocker la valeur dans `after`.
   - Determiner `flag` :
     - `OPPORTUNITY` si `before = 0` et `after > 0`.
     - `LOW` si les autres conditions reussissent sans erreur.
     - `ERROR` si la page n a pas pu etre chargee, si aucun selecteur ne fonctionne, ou si le script rencontre une exception.
   - Journaliser les erreurs detaillees dans un fichier de logs separe `consent_audit.log`.
3. Ecrire ou mettre a jour le CSV en ajoutant une ligne par domaine traite.

### Plan de tests
- **Smoke test (10 domaines)** : `example.com`, `mozilla.org`, `wikipedia.org`, `shopify.com`, `airbnb.com`, `booking.com`, `nytimes.com`, `bbc.com`, `lemonde.fr`, `lequipe.fr`.
- **Critere d execution** : le script doit traiter les 10 domaines en moins de 5 minutes sur un poste standard (>= 8 Go RAM) avec un timeout de 30 s par domaine.
- **Validation fonctionnelle** : verifier que les domaines retournent les valeurs attendues (`before`, `after`, `flag`) et que le CSV contient bien 10 lignes.
- **Robustesse** : simuler un domaine indisponible et confirmer que le script inscrit `ERROR` sans interrompre le traitement global.
