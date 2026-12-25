// Date du jour à Paris, quel que soit le fuseau de la machine.
export function aujourdhui(maintenant = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris', day: 'numeric', month: 'numeric', year: 'numeric',
    }).formatToParts(maintenant).map((p) => [p.type, Number(p.value)]),
  );
  return { jour: parts.day, mois: parts.month, annee: parts.year };
}

// "7/1", "07/01" ou "07/01/1990" -> { jour: 7, mois: 1 } ; null si illisible.
export function lireDate(texte) {
  const m = /^\s*(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?\s*$/.exec(texte ?? '');
  if (!m) return null;
  const [jour, mois] = [Number(m[1]), Number(m[2])];
  if (mois < 1 || mois > 12 || jour < 1 || jour > new Date(2024, mois, 0).getDate()) return null;
  return { jour, mois };
}

// Extrait les lignes { date, pseudo } de la réponse JSON de Google Sheets.
export function lireFeuille(reponse) {
  const debut = reponse.indexOf('{');
  let data;
  try {
    data = JSON.parse(reponse.slice(debut, reponse.lastIndexOf('}') + 1));
  } catch {
    throw new Error('Google Sheet illisible : est-il toujours partagé par lien ?');
  }
  if (data.status === 'error' || !data.table) throw new Error('Google Sheets a renvoyé une erreur');
  const cellule = (c) => String(c?.f ?? c?.v ?? '').trim();
  return data.table.rows
    .map(({ c }) => ({ date: cellule(c[0]), pseudo: cellule(c[1]) }))
    .filter(({ date, pseudo }) => date || pseudo);
}

// Les anniversaires du 29 février sont fêtés le 28 les années non bissextiles.
export function fetesDuJour(lignes, { jour, mois, annee }) {
  const bissextile = new Date(annee, 2, 0).getDate() === 29;
  return lignes.filter(({ date, pseudo }) => {
    const d = lireDate(date);
    if (!d || !pseudo) return false;
    if (d.jour === 29 && d.mois === 2 && !bissextile) d.jour = 28;
    return d.jour === jour && d.mois === mois;
  }).map(({ pseudo }) => pseudo);
}

export function composerMessage(pseudos) {
  const noms = new Intl.ListFormat('fr').format(pseudos.map((p) => `**${p}**`));
  return `🎂 Aujourd'hui, c'est l'anniversaire de ${noms} ! Joyeux anniversaire ! 🎉`;
}
