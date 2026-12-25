# Réseau social open source

Base de code d'un réseau social décentralisé construit autour d'AT Protocol. Cette édition est destinée aux développeurs qui souhaitent créer leur propre plateforme à partir de cette base.

## Personnalisation obligatoire

- Le design, les couleurs, les textes et l'architecture visuelle peuvent être entièrement modifiés.
- **Le logo neutre fourni (`public/brand-placeholder.svg`) doit obligatoirement être remplacé par votre propre logo avant toute mise en ligne ou redistribution.**
- Ne réutilisez pas le logo, les marques ni les éléments d'identité de Kelo Social pour présenter un projet dérivé.
- Chaque projet dérivé doit avoir son propre nom, son propre logo et sa propre identité visuelle.
- Ne laissez pas entendre que votre projet est officiel, exploité ou soutenu par Kelo Social.

> **Attention :** toute copie identique de l'identité visuelle ou des marques de Kelo Social peut donner lieu à des poursuites judiciaires.

## Éléments exclus

Cette édition ne comprend pas :

- les interfaces et API d'administration internes ;
- les outils privés de l'équipe d'origine ;
- Kelo ID (connexion, QR codes, API et synchronisations) ;
- tout système de vérification d'identité ou de certification de compte : aucun contrôle d'identité, demande de vérification, badge de certification ou service de certificateur n'est fourni.

L'authentification AT Protocol reste nécessaire pour se connecter à son propre compte. Elle ne constitue pas une vérification d'identité par la plateforme.

Les développeurs doivent configurer leurs propres domaines, services, clés et comptes AT Protocol. Ne réutilisez jamais les secrets ou les accès d'une autre installation.

## Installation

Prérequis : Node.js 22.23.x.

```bash
npm ci
npm run dev
```

Copiez `.env.example` vers `.env.local`, puis renseignez uniquement les intégrations que vous avez configurées. Le flux public du Journal est désactivé tant que ses paramètres ne sont pas fournis. Le panneau administrateur minimal est disponible avec `ADMIN_DIDS`. Les outils internes Kelo, les fonctions de vérification d’identité et la certification restent exclus. N’ajoutez jamais de secrets au dépôt.

Avant toute mise en production, vérifiez les routes, les dépendances, les conditions d'utilisation des services externes et la sécurité. Respectez la licence du dépôt ainsi que les droits applicables aux marques et aux ressources tierces.

## Connexion facultative avec Kelo ID

La page de connexion peut proposer un QR Kelo ID. Cette intégration est facultative et fonctionne avec le service Kelo ID configuré par l’exploitant. Elle nécessite `KELO_ID_URL` et `KELO_ID_SHARED_SECRET` côté serveur. La clé partagée doit être identique à `KELO_SOCIAL_SHARED_SECRET` configurée sur Kelo ID. Ne préfixez jamais cette clé avec `NEXT_PUBLIC_`.

Le QR est temporaire, la vérification passe par des routes serveur et le statut de connexion est lié à un état aléatoire de 256 bits. Kelo ID doit être à jour avec la prise en charge du paramètre `clientState` sur la route de statut des challenges. Le compte doit satisfaire les règles d’éligibilité Kelo ID et avoir activé la connexion réutilisable Kelo Social. Les comptes hébergés sur un autre PDS ne sont pas automatiquement éligibles à ce parcours.

## Administration de l’instance

Configurez `ADMIN_DIDS` avec une liste de DID exacts séparés par des virgules, puis `ADMIN_PASSWORD`, `ADMIN_TOTP_SECRET` (Base32) et `ADMIN_SESSION_SECRET` (au moins 32 caractères). L’accès à `/admin` exige une session AT Protocol validée auprès du PDS, un DID autorisé, le mot de passe administrateur et un code TOTP à six chiffres. La session administrateur est signée, HttpOnly, SameSite=Strict et limitée à huit heures. Cinq tentatives incorrectes déclenchent un verrouillage temporaire côté processus. L’absence de DID configuré n’accorde aucun accès administrateur. Les actions sensibles doivent toujours vérifier les droits côté serveur ; masquer un bouton dans l’interface ne constitue pas un contrôle d’accès.

## En-têtes de sécurité

Le middleware applique une CSP avec nonce, des protections anti-framing, des en-têtes de politique de permissions et HSTS en production. Vérifiez les intégrations externes de votre propre instance avant d’ajouter des domaines à la CSP.