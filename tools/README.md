# Consent Audit Tool

Ce dossier contient un script Node.js permettant d auditer en lot le comportement Basic Consent Mode sur une liste de domaines.

## Installation
- `npm install`
- `npx playwright install chromium` (premiere execution uniquement pour installer le navigateur headless).

## Preparation
1. Creer un fichier `domains.txt` a la racine du projet.
2. Renseigner un domaine par ligne (sans `https://`). Les lignes vides ou commencant par `#` sont ignorees.

## Execution
- `npm run audit`

Le script :
- Charge chaque domaine dans Chromium headless.
- Compte les requetes GA/Ads avant et apres le clic sur les boutons usuels d acceptation CMP.
- Genere `consent_audit.csv` (colonnes `domain,before,after,flag`) et `consent_audit.log` pour les erreurs detaillees.
- Imprime le contenu CSV dans la console.

## Notes
- Timeout de 30 s par domaine avec attente supplementaire de 10 s apres accepte.
- Le flag vaut `OPPORTUNITY` si aucune requete avant consent mais des requetes apres, `LOW` sinon, `ERROR` en cas d echec.

## Criteres de succes
- Echantillon smoke (10 domaines) : au moins 60 % des lignes doivent sortir en `OPPORTUNITY`.
- Parcours complet (100 domaines) : execution totale en moins de 10 minutes sur poste standard.
