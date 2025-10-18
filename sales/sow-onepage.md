# Statement of Work — Consent Mode Basic Enablement

## Portee
- Connecter la CMP existante au Google Consent Mode Basic.
- Configurer GTM pour aligner les signaux `consent` et assurer le fire control des tags GA/Ads.
- Fournir une demo locale avec CMP mock et scripts gtm.js / ga4.js prets a l import.

## Prerequis Client
- Acces editeur a Google Tag Manager (workspace de production ou clone).
- Acces technique a la CMP et/ou environnement de developpement pour injecter les hooks d acceptation.
- Disponibilite des equipes legales / privacy pour validation rapide (optionnel mais recommande).

## Engagements & SLA
- Livraison initiale (scripts, instructions et verification) sous 48 h apres reception des acces et brief complet.
- Support correctif et Q&A pendant 14 jours ouvrables suivant la livraison.

## Livrables
- Audit des flux de consentement via script batch (CSV + log).
- Demo statique locale (index.html, gtm.js, ga4.js) + documentation README/rapport.
- Checklist de conformite et template de rapport.

## Critere d acceptation
- Mesures audit : `before = 0` (aucune requete GA/Ads avant consent) puis `after = OK` (requetes visibles apres accord utilise en preuve DebugView).
- Banniere CMP appelle les fonctions `updateConsent` / `resetConsent` et les scripts GA4 reactent au signal.
- Documentation remise et testee par l equipe client.
