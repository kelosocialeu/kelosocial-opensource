# TikTok dans les Réels

Cette intégration optionnelle permet d'afficher des vidéos TikTok publiques dans le lecteur vertical de l'application.

## Fonctionnement

- Les vidéos AT Protocol restent lues avec le lecteur HLS existant.
- Les vidéos TikTok utilisent le lecteur officiel TikTok Embed Player.
- Les métadonnées publiques sont récupérées via l'API oEmbed de TikTok.
- Les vidéos restent hébergées par TikTok ; cette application ne les télécharge pas et ne les ré-héberge pas.
- Les intégrations TikTok nécessitent une configuration et des données publiées dans le dépôt AT Protocol choisi par l'exploitant.

## Configuration

Les paramètres sont facultatifs. Sans dépôt configuré, le fil n'affiche aucune vidéo TikTok.

- `TIKTOK_REPO_PDS_URL` : URL du PDS qui héberge les données publiques.
- `TIKTOK_REPO_DID` : DID du dépôt de données.
- `TIKTOK_VIDEO_COLLECTION` : collection des vidéos, par défaut `app.example.reels.tiktokvideo`.
- `TIKTOK_CREATOR_COLLECTION` : collection des créateurs, par défaut `app.example.reels.tiktokcreator`.
- `TIKTOK_BLOCK_COLLECTION` : collection des comptes bloqués, par défaut `app.example.reels.tiktokblock`.
- `TIKTOK_LIKE_COLLECTION` : collection des J'aime, par défaut `app.example.reels.tiktoklike`.
- `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `TIKTOK_SESSION_SECRET` : paramètres facultatifs pour Sign in with TikTok.
- `APP_BASE_URL` : URL HTTPS publique de cette instance, utilisée pour le callback OAuth.

Les collections AT Protocol doivent être publiées selon les lexiques utilisés par l'instance. Les noms `app.example.*` sont des espaces réservés : créez vos propres lexiques avant d'activer cette fonction.

## Routes publiques

- `GET /api/reels/tiktok` : lecture du fil TikTok public.
- `GET /api/reels/tiktok/creators/search?q=...` : recherche parmi les créateurs publiés.
- `POST /api/reels/tiktok/like` : ajout ou retrait d'un J'aime par un utilisateur connecté.
- `GET /api/reels/tiktok/creator/[handle]` : consultation d'un profil public, si les données sont configurées.
- `/tiktok/connect` : parcours facultatif de connexion TikTok.

## Limites

1. oEmbed fournit les métadonnées d'une vidéo, pas l'ensemble des publications récentes d'un créateur.
2. Le lecteur embarqué reste contrôlé par TikTok et l'autoplay peut être refusé par le navigateur.
3. Si TikTok retire ou privatise une vidéo, son lecteur peut devenir indisponible.
4. Les fonctions de curation et de gestion interne ne font pas partie de cette édition publique.
