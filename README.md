# cornelubot

Souhaite les anniversaires sur Discord, à partir d'un Google Sheet partagé par lien
(colonne A : date JJ/MM, colonne B : pseudo).

GitHub Actions lance le script chaque matin. Dans Settings > Secrets and variables > Actions,
définir trois secrets :

- `DISCORD_TOKEN` : jeton du bot
- `DISCORD_CHANNEL_ID` : identifiant du salon
- `SHEET_ID` : identifiant du Google Sheet (dans son URL, entre `/d/` et `/edit`)

Pour tester : Actions > Anniversaires > Run workflow, avec une date à simuler.
