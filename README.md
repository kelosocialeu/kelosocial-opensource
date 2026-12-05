# Social Network — Open Source

Base de code d'un réseau social décentralisé construit autour d'AT Protocol. Cette édition est destinée aux développeurs qui souhaitent créer leur propre plateforme à partir de cette base.

## Personnalisation obligatoire

- Le design, les couleurs, les textes et l'architecture visuelle peuvent être entièrement modifiés.
- **Le logo neutre fourni (`public/brand-placeholder.svg`) doit obligatoirement être remplacé par votre propre logo avant toute mise en ligne ou redistribution.**
- Ne réutilisez pas le logo, les marques ni les éléments d'identité de Kelo Social pour présenter un projet dérivé.
- Chaque projet dérivé doit avoir son propre nom, son propre logo et sa propre identité visuelle.
- Ne laissez pas entendre que votre projet est officiel, exploité ou soutenu par Kelo Social.

## Éléments exclus

Cette édition ne comprend pas les interfaces et API d'administration internes, les outils privés de l'équipe d'origine, ni Kelo ID (connexion, QR codes, API, vérification et synchronisations).

Les développeurs doivent configurer leurs propres domaines, services, clés et comptes AT Protocol. Ne réutilisez jamais les secrets ou les accès d'une autre installation.

## Installation

Prérequis : Node.js 22.23.x.

```bash
npm ci
npm run dev
```

Configurez les variables d'environnement nécessaires à votre propre instance avant le déploiement. N'ajoutez jamais de secrets au dépôt.

Vérifiez les routes, les dépendances, les conditions d'utilisation des services externes et la sécurité avant toute mise en production. Respectez la licence du dépôt ainsi que les droits applicables aux marques et ressources tierces.
