import { aujourdhui, composerMessage, fetesDuJour, lireDate, lireFeuille } from './calendrier.js';

const { DISCORD_TOKEN, DISCORD_CHANNEL_ID, SHEET_ID, DATE_TEST, DRY_RUN } = process.env;
for (const nom of ['DISCORD_TOKEN', 'DISCORD_CHANNEL_ID', 'SHEET_ID']) {
  if (!process.env[nom]) throw new Error(`${nom} manquant`);
}

const date = aujourdhui();
if (DATE_TEST) {
  const test = lireDate(DATE_TEST);
  if (!test) throw new Error('DATE_TEST invalide (format JJ/MM)');
  Object.assign(date, test);
}

const feuille = await fetch(
  `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&headers=2&gid=0`,
  { signal: AbortSignal.timeout(30_000) },
);
if (!feuille.ok) throw new Error(`Google Sheets : HTTP ${feuille.status}`);
const lignes = lireFeuille(await feuille.text());
if (!lignes.length) throw new Error('Aucun anniversaire trouvé dans la feuille');

// Les journaux GitHub sont publics : on n'y écrit ni pseudo ni date.
const illisibles = lignes.filter((l) => !l.pseudo || !lireDate(l.date)).length;
if (illisibles) console.warn(`${illisibles} ligne(s) ignorée(s) : date ou pseudo illisible`);

const pseudos = fetesDuJour(lignes, date);
console.log(`${lignes.length} lignes lues, ${pseudos.length} anniversaire(s) à souhaiter`);

if (pseudos.length && !DRY_RUN) {
  const reponse = await fetch(`https://discord.com/api/v10/channels/${DISCORD_CHANNEL_ID}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bot ${DISCORD_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'DiscordBot (https://github.com/9j7yfg4rkt-cyber/cornelubot, 0.2.0)',
    },
    // Un pseudo du fichier ne doit jamais pouvoir déclencher un @everyone.
    body: JSON.stringify({ content: composerMessage(pseudos), allowed_mentions: { parse: [] } }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!reponse.ok) throw new Error(`Discord : HTTP ${reponse.status} ${await reponse.text()}`);
  console.log('Message posté');
}
