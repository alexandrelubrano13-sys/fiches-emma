/* =====================================================================
   LES FICHES D'EMMA — appli installable (fiches, quiz, révision du jour, cartes mémoire, troupeau)
   Fichier assemblé à partir de parts/*.js (voir build.sh)
   ===================================================================== */
'use strict';
const VERSION_APPLI = '2.0.0';
const C = window.CONFIG || {};

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hasard = n => Math.floor(Math.random() * n);
const piocher = l => l[hasard(l.length)];
const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = hasard(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pluriel = (n, un, plusieurs) => n + ' ' + (n > 1 ? (plusieurs || un + 's') : un);
const sansAccents = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* Mémoire de l'appareil : préfixe obligatoire (toutes les applis du site github.io partagent la même) */
const LS = 'fe.';
function lire(k, defaut) { try { const v = localStorage.getItem(LS + k); return v === null ? defaut : JSON.parse(v); } catch (e) { return defaut; } }
function garder(k, v) {
  try { if (v === undefined) localStorage.removeItem(LS + k); else localStorage.setItem(LS + k, JSON.stringify(v)); }
  catch (e) { toast('La mémoire de l’appareil est pleine.'); }
}

/* Dates (jours « aaaa-mm-jj » en heure locale) */
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
function isoDe(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const aujourdhui = () => isoDe(new Date());
function plusJours(iso, n) { const p = iso.split('-'); const d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return isoDe(d); }
function dateCourte(ms) { const d = new Date(ms); return d.getDate() + ' ' + MOIS[d.getMonth()]; }
function dateIsoCourte(iso) { const p = String(iso || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + MOIS[+p[1] - 1] : ''; }
/* Emma est en 4e en 2026-2027 : sa classe avance toute seule chaque septembre */
function niveauEmma() {
  const n = ['4e', '3e', '2de', '1re', 'Tle'], d = new Date();
  const annee = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
  return n[Math.max(0, Math.min(n.length - 1, annee - 2026))];
}

/* Matières et leurs couleurs */
const MATIERES = ['Histoire-Géo', 'SVT', 'Maths', 'Français', 'Physique-Chimie', 'Anglais', 'Espagnol', 'Technologie', 'EMC', 'Autre'];
const COULEURS_MAT = {
  'Histoire-Géo': ['#C2410C', '#FDE9DC'], 'SVT': ['#2F7D3B', '#E5F2E1'], 'Maths': ['#1D4ED8', '#E4ECFD'], 'Français': ['#7E22CE', '#F3E8FF'],
  'Physique-Chimie': ['#0E7490', '#DFF3F7'], 'Anglais': ['#BE185D', '#FCE7F3'], 'Espagnol': ['#B45309', '#FEF3C7'],
  'Technologie': ['#4B5563', '#ECEEF1'], 'EMC': ['#1E40AF', '#E0E7FF'], 'Autre': ['#56625A', '#EFECE3']
};
function matiereDe(titre, matiere) {
  if (matiere && MATIERES.indexOf(matiere) >= 0) return matiere;
  const t = sansAccents(titre);
  if (/histoire|geo/.test(t)) return 'Histoire-Géo';
  if (/svt|sciences de la vie|biologie/.test(t)) return 'SVT';
  if (/math/.test(t)) return 'Maths';
  if (/physique|chimie/.test(t)) return 'Physique-Chimie';
  if (/francais|grammaire|conjugaison|orthographe/.test(t)) return 'Français';
  if (/anglais|english/.test(t)) return 'Anglais';
  if (/espagnol/.test(t)) return 'Espagnol';
  if (/techno/.test(t)) return 'Technologie';
  if (/emc|enseignement moral|civique/.test(t)) return 'EMC';
  return 'Autre';
}
const couleurMat = m => COULEURS_MAT[m] || COULEURS_MAT.Autre;

/* Icônes (traits) */
const ICONES = {
  retour: '<path d="M15 18l-6-6 6-6"/>', fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>', croix: '<path d="M6 6l12 12M18 6L6 18"/>',
  coche: '<path d="M5 12l5 5L20 7"/>', cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0"/>',
  photo: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', loupe: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', cartes: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  ampoule: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  alerte: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>', pdf: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  imprimer: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>', copier: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  poubelle: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>', trombone: '<path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
  galerie: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>', synchro: '<path d="M20 11A8 8 0 0 0 5.3 6.3L3 9M4 13a8 8 0 0 0 14.7 4.7L21 15M3 4v5h5M21 20v-5h-5"/>'
};
function ic(nom, taille, couleur, epaisseur) {
  return '<svg width="' + (taille || 22) + '" height="' + (taille || 22) + '" viewBox="0 0 24 24" fill="none" stroke="' + (couleur || 'currentColor') +
    '" stroke-width="' + (epaisseur || 2.2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONES[nom] || '') + '</svg>';
}

/* Une Limousine (robe froment, tour des yeux et mufle clairs) ; veau = plus petit, sans cornes */
function vache(veau, largeur, label) {
  const robe = veau ? '#C9763C' : '#B85C26', claire = '#F1C58F', fonce = '#8E4519';
  const l = largeur || 60, h = Math.round(l * 0.7);
  return '<svg width="' + l + '" height="' + h + '" viewBox="0 0 120 84" ' + (label ? 'role="img" aria-label="' + esc(label) + '"' : 'aria-hidden="true"') + '>' +
    '<path d="M24 34 C14 38 12 52 16 60" stroke="' + fonce + '" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="62" rx="4" ry="6" fill="' + fonce + '"/>' +
    '<rect x="30" y="54" width="9" height="24" rx="3" fill="' + fonce + '"/><rect x="44" y="56" width="9" height="22" rx="3" fill="' + robe + '"/>' +
    '<rect x="72" y="54" width="9" height="24" rx="3" fill="' + fonce + '"/><rect x="84" y="56" width="9" height="22" rx="3" fill="' + robe + '"/>' +
    '<rect x="22" y="26" width="76" height="36" rx="17" fill="' + robe + '"/><ellipse cx="58" cy="56" rx="26" ry="6" fill="' + claire + '" opacity=".55"/>' +
    (veau ? '' : '<path d="M96 16 C92 6 102 4 104 10" stroke="#EFE3C8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M110 16 C114 6 106 2 104 10" stroke="#EFE3C8" stroke-width="4" fill="none" stroke-linecap="round"/>') +
    '<ellipse cx="92" cy="22" rx="7" ry="4" fill="' + fonce + '" transform="rotate(-25 92 22)"/><ellipse cx="104" cy="30" rx="14" ry="13" fill="' + robe + '"/>' +
    '<circle cx="102" cy="26" r="4.5" fill="' + claire + '"/><circle cx="102.5" cy="26" r="1.8" fill="#3B2414"/>' +
    '<ellipse cx="110" cy="39" rx="9" ry="7.5" fill="' + claire + '"/><circle cx="107" cy="39" r="1.3" fill="#7A4A2A"/><circle cx="113" cy="39" r="1.3" fill="#7A4A2A"/></svg>';
}

/* Messages et fenêtres */
let minuteurToast = 0;
function toast(msg, duree) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => { t.hidden = true; }, duree || 3500);
}
function erreur(message, code) { const e = new Error(message); e.code = code || ''; return e; }
let feuilleOuverte = null;
function feuille(html) {
  fermerFeuille();
  const v = document.createElement('div');
  v.className = 'voile';
  v.innerHTML = '<div class="feuille" role="dialog" aria-modal="true"><div class="poignee"></div>' + html + '</div>';
  v.addEventListener('click', e => { if (e.target === v) fermerFeuille(); });
  document.body.appendChild(v);
  feuilleOuverte = v;
  return v;
}
function fermerFeuille() { if (feuilleOuverte) { feuilleOuverte.remove(); feuilleOuverte = null; } }
function confirmer(question, detail, oui, libelle) {
  feuille('<h2>' + esc(question) + '</h2>' + (detail ? '<p style="margin:0 0 6px;color:#56625A">' + esc(detail) + '</p>' : '') +
    '<div class="rangee" style="margin-top:14px"><button class="btn neutre" data-a="fermer">Non</button><button class="btn rouge" data-a="confirmerOui">' + esc(libelle || 'Oui') + '</button></div>');
  ACTIONS.confirmerOui = () => { fermerFeuille(); oui(); };
}

/* Un seul écouteur pour tous les boutons (data-a) */
const ACTIONS = { fermer: () => fermerFeuille() };
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = ACTIONS[el.dataset.a];
  if (!f) return;
  e.preventDefault();
  Promise.resolve().then(() => f(el, e)).catch(err => { console.error(err); toast(err.message || 'Oups, ça n’a pas marché.'); });
});

/* ---------------------------------------------------------------- Le serveur (le script Google des fiches) */
function serveur(action, donnees) {
  if (!C.SERVEUR || /A_REMPLACER/.test(C.SERVEUR)) return Promise.reject(erreur('L’appli n’est pas encore configurée : adresse du serveur à mettre dans config.js.', 'config'));
  const d = Object.assign({ action: action, code: E.code }, donnees || {});
  return fetch(C.SERVEUR, { method: 'POST', body: JSON.stringify(d), redirect: 'follow' })
    .catch(() => { throw erreur('Pas de réseau : vérifie le Wi-Fi ou les données mobiles.', 'reseau'); })
    .then(r => r.json().catch(() => { throw erreur('Le serveur des fiches ne répond pas correctement.', 'reseau'); }))
    .then(r => {
      if (r && r.codeInvalide) { E.code = ''; garder('code', undefined); aller('code', r.message); throw erreur(r.message, 'code'); }
      if (!r || r.ok === false) throw erreur((r && r.message) || 'Réponse inattendue.');
      return r;
    });
}
/* =====================================================================
   Les données : gardées sur l'appareil (pour réviser sans réseau) et synchronisées avec le Drive
   ===================================================================== */
const E = {
  code: lire('code', ''),
  fiches: lire('fiches', {}),            /* id → { id, titre, matiere, date, debloque, meilleurScore, nbQuestions, nbPages, fiche, quiz } */
  troupeau: lire('troupeau', { animaux: [] }),
  revision: lire('revision', { etats: {}, serie: { dernier: '', n: 0 } }),
  attenteRev: lire('attenteRev', {}),     /* états de révision pas encore envoyés */
  attenteQuiz: lire('attenteQuiz', []),   /* résultats de quiz pas encore envoyés */
  synchroEnCours: false,
  ecran: null
};
function garderTout() {
  garder('fiches', E.fiches); garder('troupeau', E.troupeau); garder('revision', E.revision);
  garder('attenteRev', E.attenteRev); garder('attenteQuiz', E.attenteQuiz);
}
const listeFiches = () => Object.values(E.fiches).sort((a, b) => b.date - a.date);

/* Synchronisation : envoie ce qui attend, puis récupère ce qui a changé */
function synchroniser(silencieux) {
  if (E.synchroEnCours || !E.code) return Promise.resolve(false);
  E.synchroEnCours = true;
  const connues = {};
  Object.values(E.fiches).forEach(f => { if (f.fiche) connues[f.id] = f.date; });
  return envoyerAttentes()
    .then(() => serveur('synchroniser', { connues: connues }))
    .then(r => {
      const neuves = {};
      r.fiches.forEach(f => {
        const avant = E.fiches[f.id];
        neuves[f.id] = Object.assign({}, f, (f.fiche === undefined && avant) ? { fiche: avant.fiche, quiz: avant.quiz } : {});
        neuves[f.id].matiere = matiereDe(f.titre, f.matiere);
      });
      E.fiches = neuves;
      E.troupeau = r.troupeau || { animaux: [] };
      fusionnerRevision(r.revision);
      garderTout();
      E.synchroEnCours = false;
      rafraichir();
      return true;
    })
    .catch(err => {
      E.synchroEnCours = false;
      if (!silencieux && err.code !== 'code') toast(err.code === 'reseau' ? 'Pas de réseau : tu révises avec les fiches gardées sur l’appareil.' : err.message, 4500);
      return false;
    });
}
function envoyerAttentes() {
  const quiz = E.attenteQuiz.slice();
  let p = Promise.resolve();
  quiz.forEach(q => {
    p = p.then(() => serveur('enregistrerResultatQuiz', q).then(() => {
      E.attenteQuiz = E.attenteQuiz.filter(x => x !== q); garder('attenteQuiz', E.attenteQuiz);
    }));
  });
  return p.then(() => {
    const etats = E.attenteRev;
    if (!Object.keys(etats).length && !E.serieAEnvoyer) return;
    return serveur('majRevision', { etats: etats, serie: E.revision.serie }).then(r => {
      Object.keys(etats).forEach(k => { if (E.attenteRev[k] === etats[k]) delete E.attenteRev[k]; });
      E.serieAEnvoyer = false;
      fusionnerRevision(r.revision);
      garderTout();
    });
  });
}
function fusionnerRevision(r) {
  if (!r) return;
  const etats = Object.assign({}, r.etats || {});
  Object.keys(E.attenteRev).forEach(k => { if (!etats[k] || E.attenteRev[k].t >= (etats[k].t || 0)) etats[k] = E.attenteRev[k]; });
  const s = r.serie || { dernier: '', n: 0 };
  E.revision = { etats: etats, serie: (E.revision.serie && E.revision.serie.dernier > s.dernier) ? E.revision.serie : s };
}

/* ---------------------------------------------------------------- La révision du jour (méthode des cases)
   Chaque question est dans une case : 0 = à revoir demain, 1 = dans 3 jours, 2 = dans 1 semaine, 3 = dans 2 semaines, 4 = sue (1 mois).
   Juste → elle monte d'une case ; fausse → retour en case 0 (demain). */
const INTERVALLES = [1, 3, 7, 14, 30];
const NB_REVISION = 10;
function empreinte(t) { let h = 5381; const s = String(t); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
const idQuestion = (ficheId, q) => ficheId + ':' + empreinte(q.question);
function toutesLesQuestions() {
  const l = [];
  listeFiches().forEach(f => (f.quiz || []).forEach(q => l.push({ qid: idQuestion(f.id, q), fiche: f, q: q })));
  return l;
}
function noterQuestion(qid, juste) {
  const avant = E.revision.etats[qid] || { b: 0, n: 0, r: 0 };   /* une nouvelle question juste part directement à « dans 3 jours » */
  const b = juste ? Math.min(4, avant.b + 1) : 0;
  const e = { b: b, p: plusJours(aujourdhui(), juste ? INTERVALLES[b] : 1), n: (avant.n || 0) + 1, r: (avant.r || 0) + (juste ? 0 : 1), t: Date.now() };
  E.revision.etats[qid] = e;
  E.attenteRev[qid] = e;
  garder('revision', E.revision); garder('attenteRev', E.attenteRev);
  return e;
}
function preparerRevisionDuJour() {
  const auj = aujourdhui();
  let j = lire('jour', null);
  /* le tirage du jour est figé dès qu'Emma a commencé ; avant, il suit les nouvelles fiches */
  if (j && j.date === auj && (j.i > 0 || j.fini)) return j;
  const toutes = toutesLesQuestions();
  const dues = toutes.filter(x => { const e = E.revision.etats[x.qid]; return e && e.p <= auj; })
    .sort((a, b) => E.revision.etats[a.qid].b - E.revision.etats[b.qid].b || E.revision.etats[a.qid].p.localeCompare(E.revision.etats[b.qid].p));
  const nouvelles = toutes.filter(x => !E.revision.etats[x.qid]);
  /* les nouvelles : des fiches les plus récentes d'abord, mélangées entre fiches */
  const choix = dues.slice(0, NB_REVISION);
  const parFiche = {};
  nouvelles.forEach(x => { (parFiche[x.fiche.id] = parFiche[x.fiche.id] || []).push(x); });
  const ordre = listeFiches().map(f => f.id).filter(id => parFiche[id]);
  while (choix.length < NB_REVISION && ordre.some(id => parFiche[id].length)) {
    ordre.forEach(id => { if (choix.length < NB_REVISION && parFiche[id].length) choix.push(parFiche[id].splice(hasard(parFiche[id].length), 1)[0]); });
  }
  j = { date: auj, qids: melanger(choix).map(x => x.qid), i: 0, score: 0, fini: false, rattrapees: dues.length };
  garder('jour', j);
  return j;
}
function questionParId(qid) { return toutesLesQuestions().find(x => x.qid === qid) || null; }
function compterCases() {
  const c = [0, 0, 0, 0, 0];
  const ids = new Set(toutesLesQuestions().map(x => x.qid));
  Object.keys(E.revision.etats).forEach(k => { if (ids.has(k)) c[E.revision.etats[k].b]++; });
  return c;
}
function finirRevisionDuJour() {
  const auj = aujourdhui(), s = E.revision.serie || { dernier: '', n: 0 };
  if (s.dernier === auj) return;
  E.revision.serie = { dernier: auj, n: s.dernier === plusJours(auj, -1) ? s.n + 1 : 1 };
  E.serieAEnvoyer = true;
  garder('revision', E.revision);
}
function serieActuelle() {
  const s = E.revision.serie || { dernier: '', n: 0 };
  return (s.dernier === aujourdhui() || s.dernier === plusJours(aujourdhui(), -1)) ? s.n : 0;
}

/* ---------------------------------------------------------------- Cartes mémoire : tirées de la fiche elle-même
   « **Mot** : définition » → une carte ; la catégorie vient du titre de la partie (Vocabulaire, Dates…) */
function cartesDe(fiche) {
  const cartes = [];
  let partie = '';
  String(fiche.fiche || '').split('\n').forEach(ligne => {
    const h = /^#{2,3}\s+(.*)$/.exec(ligne);
    if (h) { partie = sansAccents(h[1]); return; }
    const m = /^\s*(?:[-*]\s+)?\*\*([^*]{1,80})\*\*\s*[:：–-]\s*(.{3,})$/.exec(ligne);
    if (!m) {
      const t = /^\|\s*([^|]{1,60}?)\s*\|\s*([^|]{3,}?)\s*\|\s*$/.exec(ligne);   /* tableau à deux colonnes */
      if (t && !/^-+$/.test(t[1].replace(/[:\s]/g, '')) && !/^(date|mot|nom|formule)s?$/i.test(t[1].trim())) cartes.push(carte(t[1], t[2], partie));
      return;
    }
    cartes.push(carte(m[1], m[2], partie));
  });
  const vues = {};
  return cartes.filter(c => { const k = sansAccents(c.recto); if (vues[k]) return false; vues[k] = 1; return true; });
}
function carte(recto, verso, partie) {
  recto = recto.replace(/\*\*/g, '').trim(); verso = verso.replace(/\*\*/g, '').replace(/^\s*[:–-]\s*/, '').trim();
  let type = 'Vocabulaire';
  if (/date/.test(partie) || /^(le |la |en |vers )?\d{1,2}(er)? \w+ \d{3,4}$|^\d{3,4}(\s*[-–]\s*\d{3,4})?$|siecle/.test(sansAccents(recto))) type = 'Dates';
  else if (/personnage/.test(partie)) type = 'Personnages';
  else if (/formule|regle|propriete|theoreme/.test(partie)) type = 'Formules';
  return { recto: recto, verso: verso, type: type };
}
/* =====================================================================
   Écrans : navigation, code secret, accueil
   ===================================================================== */
const ECRANS = {};
let filtreMatiere = 'Toutes', recherche = '';
function aller(nom, param) {
  const avant = ECRANS[E.ecran];
  if (avant && avant.quitter) avant.quitter();
  fermerFeuille();
  E.ecran = nom; E.param = param === undefined ? null : param;
  if (nom !== 'chargement' && nom !== 'code') sessionStorage.setItem(LS + 'ecran', JSON.stringify({ nom: nom, param: typeof param === 'string' ? param : null }));
  rendre();
  window.scrollTo(0, 0);
}
function rendre() {
  const e = ECRANS[E.ecran]; if (!e) return;
  $('#app').innerHTML = e.vue(E.param);
  if (e.monte) e.monte(E.param);
}
function rafraichir() { const e = ECRANS[E.ecran]; if (e && e.rafraichissable) rendre(); }
ACTIONS.aller = el => aller(el.dataset.ecran, el.dataset.p);

/* ---------------------------------------------------------------- Code secret */
ECRANS.code = {
  vue: msg => '<div class="ecran" style="align-items:center;justify-content:center;text-align:center;gap:16px">' + vache(false, 130) +
    '<h1 style="font-size:28px">Les fiches d’Emma</h1><p style="margin:0;color:#56625A;font-weight:700">Entre ton code secret.<br>Tu ne le taperas qu’une seule fois sur cet appareil.</p>' +
    '<input id="champCode" class="champ" type="password" inputmode="numeric" autocomplete="off" maxlength="20" aria-label="Code secret" style="max-width:260px;text-align:center;font-size:26px;letter-spacing:.4em">' +
    '<button class="btn" style="min-width:220px" data-a="validerCode">Entrer</button>' +
    (msg ? '<div class="message erreur" role="alert">' + esc(msg) + '</div>' : '') + '</div>',
  monte: () => { const c = $('#champCode'); c.focus(); c.addEventListener('keydown', e => { if (e.key === 'Enter') ACTIONS.validerCode($('[data-a="validerCode"]')); }); }
};
ACTIONS.validerCode = el => {
  const c = $('#champCode').value.trim(); if (!c) return;
  el.disabled = true; el.textContent = 'Vérification…';
  E.code = c;
  return serveur('verifierCode').then(() => {
    garder('code', c);
    aller('accueil');
    synchroniser();
  }).catch(err => { if (err.code !== 'code') aller('code', err.message); });
};

/* ---------------------------------------------------------------- Accueil */
function etatFiche(f) {
  if (!f.nbQuestions && !(f.quiz || []).length) return 'débloquée';
  const n = f.nbQuestions || (f.quiz || []).length;
  if (f.debloque) return f.meilleurScore !== null && f.meilleurScore !== undefined ? 'quiz réussi ' + f.meilleurScore + '/' + n : 'débloquée';
  return f.meilleurScore !== null && f.meilleurScore !== undefined ? 'meilleur score ' + f.meilleurScore + '/' + n : 'quiz à faire';
}
function itemFiche(f) {
  const ok = f.debloque;
  return '<button class="fiche-item" data-a="ouvrirFiche" data-id="' + esc(f.id) + '"><span class="ico" style="background:' + (ok ? '#E5F2E1' : '#FDE9DC') + '">' +
    (ok ? ic('coche', 20, '#2F7D3B', 2.6) : ic('cadenas', 20, '#C2410C')) + '</span><span style="flex:1;min-width:0"><b>' + esc(f.titre) + '</b><small>' +
    esc(dateCourte(f.date)) + ' · ' + pluriel(f.nbPages || 0, 'page') + ' · ' + esc(etatFiche(f)) + (f.fiche ? '' : ' · pas encore sur l’appareil') + '</small></span></button>';
}
function listeFiltree() {
  const r = sansAccents(recherche.trim());
  return listeFiches().filter(f => (filtreMatiere === 'Toutes' || f.matiere === filtreMatiere) &&
    (!r || sansAccents(f.titre + ' ' + (f.fiche || '')).indexOf(r) >= 0));
}
function htmlListe() {
  const l = listeFiltree();
  if (!listeFiches().length) return '<div class="carte vide">Tu n’as pas encore de fiche.<br>Touche « Nouvelle fiche » pour photographier ton premier cours !</div>';
  if (!l.length) return '<div class="vide">Aucune fiche ne correspond.</div>';
  const parMat = {};
  l.forEach(f => { (parMat[f.matiere] = parMat[f.matiere] || []).push(f); });
  return MATIERES.filter(m => parMat[m]).map(m => '<div class="mat"><i style="background:' + couleurMat(m)[0] + '"></i>' + esc(m) + '</div>' + parMat[m].map(itemFiche).join('')).join('');
}
function htmlPreMini() {
  const a = E.troupeau.animaux || [];
  const vaches = a.filter(x => x.type === 'vache').length, veaux = a.length - vaches;
  return '<button class="pre-mini" data-a="aller" data-ecran="pre"><span class="titre">Mon pré · ' + (a.length ? pluriel(vaches, 'vache') + (veaux ? ', ' + pluriel(veaux, 'veau', 'veaux') : '') : 'encore vide') + '</span>' +
    (a.length ? a.slice(-5).map(x => vache(x.type === 'veau', x.type === 'veau' ? 34 : 46)).join('') : '<span style="font-size:13px;font-weight:700;color:#1F5A2A">Chaque quiz réussi t’apporte une Limousine !</span>') +
    '<span style="margin-left:auto;font-size:13px;font-weight:800;color:#1F5A2A">Voir</span></button>';
}
function htmlRevisionJour() {
  const total = toutesLesQuestions().length;
  if (!total) return '';
  const j = preparerRevisionDuJour();
  const auj = aujourdhui(), d = new Date();
  const date = JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
  if (j && j.date === auj && j.fini) {
    return '<section class="revision-jour"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="fred" style="font-size:21px">Révision du jour</span><span class="badge" style="background:rgba(255,255,255,.18)">' + esc(date) + '</span></div>' +
      '<span style="font-size:14.5px">C’est fait pour aujourd’hui : ' + j.score + ' / ' + j.qids.length + '. Reviens demain pour garder ta série de ' + pluriel(serieActuelle(), 'jour') + ' !</span></section>';
  }
  const n = j.qids.length;
  if (!n) {
    const c = compterCases();
    return '<section class="revision-jour"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="fred" style="font-size:21px">Révision du jour</span><span class="badge" style="background:rgba(255,255,255,.18)">' + esc(date) + '</span></div>' +
      '<span style="font-size:14.5px">Tout est à jour, rien à revoir aujourd’hui !' + (c[0] ? ' ' + pluriel(c[0], 'question reviendra', 'questions reviendront') + ' demain.' : '') + '</span></section>';
  }
  const dues = j.qids.filter(q => { const e = E.revision.etats[q]; return e && e.b === 0 && e.r > 0; }).length;
  const encours = j.i > 0;
  return '<section class="revision-jour"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="fred" style="font-size:21px">Révision du jour</span><span class="badge" style="background:rgba(255,255,255,.18)">' + esc(date) + '</span></div>' +
    '<span style="font-size:14.5px">' + pluriel(n, 'question') + ' tirées de tes fiches' + (dues ? ', dont <b>' + pluriel(dues, 'que tu avais ratée', 'que tu avais ratées') + '</b>' : '') + '. Environ ' + Math.max(2, Math.round(n / 2)) + ' minutes.</span>' +
    '<button class="btn" data-a="aller" data-ecran="revision">' + (encours ? 'Continuer (' + j.i + '/' + j.qids.length + ')' : 'Commencer') + ic('fleche', 18, 'currentColor', 2.6) + '</button></section>';
}
ECRANS.accueil = {
  rafraichissable: true,
  vue: () => {
    const fiches = listeFiches(), serie = serieActuelle();
    const mats = MATIERES.filter(m => fiches.some(f => f.matiere === m));
    if (filtreMatiere !== 'Toutes' && mats.indexOf(filtreMatiere) < 0) filtreMatiere = 'Toutes';
    return '<div class="ecran" style="padding-bottom:110px"><header class="entete">' + vache(false, 58) +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><h1 style="font-size:24px;line-height:1.1">Les fiches d’Emma</h1><span style="font-size:13px;color:#56625A;font-weight:700">' +
      esc(niveauEmma()) + ' · ' + pluriel(fiches.length, 'fiche') + (serie ? ' · ' + pluriel(serie, 'jour') + ' d’affilée' : '') + '</span></div>' +
      '<button class="rond" aria-label="Réglages" data-a="reglages">' + ic('reglages', 22) + '</button></header>' +
      htmlRevisionJour() + htmlPreMini() +
      '<label class="recherche">' + ic('loupe', 20, '#56625A') + '<input id="recherche" type="search" placeholder="Chercher une fiche, un mot…" aria-label="Chercher une fiche" value="' + esc(recherche) + '"></label>' +
      (mats.length > 1 ? '<div class="defile">' + ['Toutes'].concat(mats).map(m => '<button class="puce' + (m === filtreMatiere ? ' on' : '') + '" data-a="filtre" data-m="' + esc(m) + '">' + esc(m) + '</button>').join('') + '</div>' : '') +
      '<div id="liste" style="display:flex;flex-direction:column;gap:8px">' + htmlListe() + '</div></div>' +
      '<button class="fab" data-a="nouvelleFiche">' + ic('photo', 24) + 'Nouvelle fiche</button>';
  },
  monte: () => {
    $('#recherche').addEventListener('input', e => { recherche = e.target.value; $('#liste').innerHTML = htmlListe(); });
  }
};
ACTIONS.filtre = el => { filtreMatiere = el.dataset.m; rendre(); };
ACTIONS.reglages = () => {
  feuille('<h2>Réglages</h2><div style="display:flex;flex-direction:column;gap:10px">' +
    '<button class="btn neutre" data-a="synchroManuelle">' + ic('synchro', 20) + 'Récupérer mes fiches maintenant</button>' +
    '<button class="btn neutre" data-a="oublierCode">Oublier le code sur cet appareil</button>' +
    '<p style="margin:6px 0 0;color:#56625A;font-size:13px;text-align:center">Version ' + VERSION_APPLI + ' · fiches créées par une IA à partir de ton cours : en cas de doute, c’est ton cours qui a raison.</p></div>');
};
ACTIONS.synchroManuelle = () => { fermerFeuille(); toast('Je récupère tes fiches…'); return synchroniser().then(ok => { if (ok) toast('Tes fiches sont à jour.'); }); };
ACTIONS.oublierCode = () => confirmer('Oublier le code sur cet appareil ?', 'Il faudra le retaper pour ouvrir tes fiches.', () => { E.code = ''; garder('code', undefined); aller('code'); }, 'Oublier');
/* =====================================================================
   Nouvelle fiche : photos du cours → lecture des pages → l'IA écrit la fiche et le quiz
   ===================================================================== */
const MAX_FICHIERS = 10, MAX_PDF_MO = 10, MAX_COTE_PX = 2000, MAX_IMG_OCTETS = 1.8e6, LECTURES_EN_PARALLELE = 3;
const ETAPES_IA = ['Je repère les notions importantes…', 'J’écris un brouillon de fiche…', 'Je vérifie qu’il n’y a pas d’erreur…',
  'Je compare avec ton cours…', 'Je mets ta fiche au propre…', 'Je prépare ton quiz…', 'Encore quelques secondes, le troupeau rentre…'];
let NF = { matiere: null, fichiers: [], ajout: null };

ACTIONS.nouvelleFiche = () => { NF = { matiere: null, fichiers: [], ajout: null }; aller('nouvelle'); };
ECRANS.nouvelle = {
  vue: () => {
    const f = NF.ajout ? E.fiches[NF.ajout] : null;
    return '<div class="ecran"><button class="lien" data-a="' + (f ? 'retourFiche' : 'retourAccueil') + '">' + ic('retour', 20, 'currentColor', 2.4) + (f ? 'Ma fiche' : 'Mes fiches') + '</button>' +
      '<h1 style="font-size:27px">' + (f ? 'Pages oubliées' : 'Nouvelle fiche') + '</h1>' +
      (f ? '<p style="margin:0;color:#56625A;font-weight:700">Pour « ' + esc(f.titre) + ' ». Toute la fiche et son quiz seront refaits avec les nouvelles pages.</p>'
        : '<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:800;color:#56625A">C’est quelle matière ?</span><div style="display:flex;flex-wrap:wrap;gap:8px">' +
          MATIERES.map(m => { const c = couleurMat(m); const on = NF.matiere === m; return '<button class="puce" data-a="choisirMatiere" data-m="' + esc(m) + '" style="' + (on ? 'background:' + c[0] + ';border-color:' + c[0] + ';color:#fff' : '') + '">' + esc(m) + '</button>'; }).join('') + '</div></div>') +
      '<label class="btn roux" style="min-height:76px;border-radius:22px;font-size:21px">' + ic('photo', 30) + 'Prendre une page en photo<input type="file" accept="image/*" capture="environment" id="champPhoto" hidden></label>' +
      '<label class="btn neutre">' + ic('galerie', 20) + 'Choisir dans la galerie ou un PDF<input type="file" accept="image/*,application/pdf" multiple id="champGalerie" hidden></label>' +
      '<div style="display:flex;align-items:center;justify-content:space-between"><span class="fred" style="font-size:18px">Mes pages</span><span style="font-size:13px;font-weight:800;color:#56625A">' + NF.fichiers.length + ' / ' + MAX_FICHIERS + '</span></div>' +
      '<div class="pages">' + NF.fichiers.map((x, i) => '<div class="page' + (x.pdf ? ' pdf' : '') + '"' + (x.url ? ' style="background-image:url(' + x.url + ')"' : '') + '>' + (x.pdf ? 'PDF' : '') +
        '<span class="num">' + (i + 1) + '</span><button class="x" aria-label="Retirer la page ' + (i + 1) + '" data-a="retirerPage" data-i="' + i + '">' + ic('croix', 12, 'currentColor', 3) + '</button></div>').join('') +
      (NF.fichiers.length < MAX_FICHIERS ? '<label class="ajout-page" aria-label="Ajouter une page">' + ic('plus', 26, 'currentColor', 2.4) + '<input type="file" accept="image/*" capture="environment" class="champPhoto2" hidden></label>' : '') + '</div>' +
      '<div class="astuce">' + ic('ampoule', 20) + '<span>Pose ta feuille bien à plat, près d’une fenêtre, et prends les pages dans l’ordre du cours.</span></div>' +
      '<div id="msgNouvelle"></div><div class="espace"></div>' +
      '<button class="btn" data-a="fabriquer"' + (NF.fichiers.length ? '' : ' disabled') + '>' + (f ? 'Mettre ma fiche à jour' : 'Fabriquer ma fiche') + '</button></div>';
  },
  monte: () => {
    $$('#champPhoto, #champGalerie, .champPhoto2').forEach(c => c.addEventListener('change', e => { ajouterFichiers(e.target.files); }));
  }
};
ACTIONS.retourAccueil = () => aller('accueil');
ACTIONS.retourFiche = () => aller('fiche', NF.ajout);
ACTIONS.choisirMatiere = el => { NF.matiere = el.dataset.m; rendre(); };
ACTIONS.retirerPage = el => { const x = NF.fichiers.splice(+el.dataset.i, 1)[0]; if (x && x.url) URL.revokeObjectURL(x.url); rendre(); };
function ajouterFichiers(liste) {
  let msg = '';
  Array.from(liste || []).forEach(f => {
    if (NF.fichiers.length >= MAX_FICHIERS) { msg = 'Maximum ' + MAX_FICHIERS + ' pages à la fois.'; return; }
    const pdf = f.type === 'application/pdf';
    if (!pdf && !/^image\//.test(f.type)) { msg = '« ' + f.name + ' » n’est pas une photo ou un PDF.'; return; }
    if (pdf && f.size > MAX_PDF_MO * 1048576) { msg = '« ' + f.name + ' » dépasse ' + MAX_PDF_MO + ' Mo.'; return; }
    NF.fichiers.push({ file: f, pdf: pdf, url: pdf ? null : URL.createObjectURL(f) });
  });
  rendre();
  if (msg) $('#msgNouvelle').innerHTML = '<div class="message erreur">' + esc(msg) + '</div>';
}

/* Préparation : PDF en base64, photos réduites et compressées (l'OCR de Drive refuse les images de plus de 2 Mo) */
function lireEnBase64(f) {
  return new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => ko(erreur('Impossible de lire « ' + f.name + ' ».')); r.readAsDataURL(f); });
}
function compresserImage(f) {
  return new Promise((ok, ko) => {
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => {
      let w = img.naturalWidth, h = img.naturalHeight;
      const ratio = Math.min(1, MAX_COTE_PX / Math.max(w, h));
      w = Math.round(w * ratio); h = Math.round(h * ratio);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      let q = 0.88, d = c.toDataURL('image/jpeg', q);
      while (d.length * 0.75 > MAX_IMG_OCTETS && q > 0.4) { q -= 0.08; d = c.toDataURL('image/jpeg', q); }
      ok({ name: (f.name || 'page').replace(/\.[^.]+$/, '') + '.jpg', mimeType: 'image/jpeg', data: d.split(',')[1] });
    };
    img.onerror = () => { URL.revokeObjectURL(url); ko(erreur('Je n’arrive pas à ouvrir la photo « ' + f.name + ' ».')); };
    img.src = url;
  });
}
const preparer = x => x.pdf ? lireEnBase64(x.file).then(d => ({ name: x.file.name, mimeType: 'application/pdf', data: d })) : compresserImage(x.file);

/* Écran d'attente */
ECRANS.chargement = {
  vue: () => '<div class="chargement"><div class="marche">' + vache(false, 140) + '</div><span class="fred" id="etape" style="font-size:20px">Je prépare tes photos…</span>' +
    '<div class="barre" style="max-width:420px"><div id="progression" style="width:2%"></div></div><span style="color:#56625A;font-weight:700">Ça peut prendre 1 à 2 minutes. Ne ferme pas l’appli.</span></div>'
};
function progression(p, t) { const b = $('#progression'); if (b) b.style.width = p + '%'; if (t && $('#etape')) $('#etape').textContent = t; }

let verrouEcran = null;
ACTIONS.fabriquer = () => {
  if (!NF.ajout && !NF.matiere) { $('#msgNouvelle').innerHTML = '<div class="message erreur">Choisis d’abord la matière de ton cours.</div>'; return; }
  const fichiers = NF.fichiers.slice(), ajout = NF.ajout;
  aller('chargement');
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(v => { verrouEcran = v; }).catch(() => {}); } catch (e) { /* pas grave */ }
  const textes = new Array(fichiers.length);
  let suivant = 0, finies = 0, minuteur = 0;
  progression(3, 'Je lis ton cours… page 0 sur ' + fichiers.length);
  const lecteur = () => {
    if (suivant >= fichiers.length) return Promise.resolve();
    const i = suivant++;
    return preparer(fichiers[i]).then(p => serveur('lirePage', { fichier: p })).then(r => {
      textes[i] = r.texte; finies++;
      progression(3 + Math.round(finies / fichiers.length * 37), 'Je lis ton cours… page ' + finies + ' sur ' + fichiers.length);
      return lecteur();
    });
  };
  return Promise.all(Array.from({ length: Math.min(LECTURES_EN_PARALLELE, fichiers.length) }, lecteur)).then(() => {
    let k = 0, p = 40;
    progression(p, ETAPES_IA[0]);
    minuteur = setInterval(() => { k = Math.min(k + 1, ETAPES_IA.length - 1); p = Math.min(p + 8, 95); progression(p, ETAPES_IA[k]); }, 9000);
    return ajout ? serveur('ajouterPages', { id: ajout, textes: textes }) : serveur('genererFiche', { textes: textes, matiere: NF.matiere });
  }).then(r => {
    clearInterval(minuteur);
    progression(100);
    if (verrouEcran) { verrouEcran.release().catch(() => {}); verrouEcran = null; }
    fichiers.forEach(x => { if (x.url) URL.revokeObjectURL(x.url); });
    const id = r.id || ('local-' + Date.now());
    E.fiches[id] = { id: id, titre: r.titre, matiere: matiereDe(r.titre, r.matiere), date: r.date || Date.now(), debloque: !!r.debloque, meilleurScore: null,
      nbQuestions: (r.quiz || []).length, nbPages: r.nbPages || fichiers.length, fiche: r.fiche, quiz: r.quiz || [] };
    garder('fiches', E.fiches);
    NF = { matiere: null, fichiers: [], ajout: null };
    aller('fiche', id);
    const msgs = [];
    if (ajout) msgs.push('Ta fiche a été mise à jour avec les nouvelles pages. Un nouveau quiz t’attend !');
    if (r.avertissement) msgs.push(r.avertissement);
    if (!(r.quiz || []).length) msgs.push('Le quiz n’a pas pu être préparé cette fois : ta fiche est débloquée directement.');
    if (msgs.length) $('#msgFiche').innerHTML = '<div class="message info">' + esc(msgs.join(' ')) + '</div>';
  }).catch(err => {
    clearInterval(minuteur);
    if (verrouEcran) { verrouEcran.release().catch(() => {}); verrouEcran = null; }
    if (err.code === 'code') return;
    aller('nouvelle');
    $('#msgNouvelle').innerHTML = '<div class="message erreur">' + esc(err.message) + '</div>';
  });
};
/* =====================================================================
   La fiche (verrouillée tant que le quiz n'est pas réussi)
   ===================================================================== */
const SCORE_MINI = 7;   /* bonnes réponses sur 10 pour débloquer la fiche */
const seuil = f => Math.ceil((f.quiz || []).length * SCORE_MINI / 10);
function rendreMarkdown(md) {
  /* les émojis des titres viennent de l'IA : on les retire, l'appli dessine ses propres icônes */
  const propre = String(md || '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/^(#+)\s+/gm, '$1 ');
  if (window.marked && window.DOMPurify) return DOMPurify.sanitize(marked.parse(propre));
  return '<pre style="white-space:pre-wrap">' + esc(propre) + '</pre>';
}
ECRANS.fiche = {
  vue: id => {
    const f = E.fiches[id];
    if (!f) return '<div class="ecran"><button class="lien" data-a="retourAccueil">' + ic('retour', 20) + 'Mes fiches</button><div class="vide">Fiche introuvable.</div></div>';
    const c = couleurMat(f.matiere), quiz = (f.quiz || []).length;
    const ok = f.debloque || !quiz;
    let h = '<div class="ecran ecran-fiche"><div style="display:flex;align-items:center;gap:8px"><button class="lien" data-a="retourAccueil">' + ic('retour', 20, 'currentColor', 2.4) + 'Mes fiches</button><div class="espace"></div>' +
      '<button class="badge" style="border:none;background:' + c[0] + ';color:#fff;min-height:32px" data-a="changerMatiere" data-id="' + esc(id) + '">' + esc(f.matiere) + '</button></div>';
    if (!ok) h += '<div class="verrou">' + ic('cadenas', 22, '#F1C58F') + '<span>Lis ta fiche jusqu’en bas, puis réussis le quiz (' + seuil(f) + ' sur ' + quiz + ') pour la télécharger et gagner une Limousine.</span></div>';
    h += '<div id="msgFiche"></div>';
    if (!f.fiche) {
      h += '<div class="carte vide">Cette fiche n’est pas encore sur l’appareil.<br><button class="btn contour" style="margin:12px auto 0" data-a="telechargerFiche" data-id="' + esc(id) + '">La récupérer</button></div></div>';
      return h;
    }
    h += '<article class="fiche" id="fiche" style="--mat:' + c[0] + ';--mat-c:' + c[1] + '">' + rendreMarkdown(f.fiche) + '</article>';
    if (ok) h += '<div class="rangee"><button class="btn contour" data-a="pdf" data-id="' + esc(id) + '">' + ic('pdf', 18) + 'PDF</button><button class="btn neutre" data-a="imprimer">' + ic('imprimer', 18) + 'Imprimer</button><button class="btn neutre" data-a="copier">' + ic('copier', 18) + 'Copier</button></div>';
    if (quiz) h += '<button class="btn" data-a="commencerQuiz" data-id="' + esc(id) + '">' + (ok ? 'Refaire le quiz pour m’entraîner' : 'J’ai bien lu, je passe au quiz') + '</button>';
    h += '<div class="rangee"><button class="btn contour" data-a="ouvrirCartes" data-id="' + esc(id) + '">' + ic('cartes', 18) + 'Cartes mémoire</button>' +
      (/^local-/.test(id) ? '' : '<button class="btn neutre" data-a="pagesOubliees" data-id="' + esc(id) + '">' + ic('trombone', 18) + 'Pages oubliées</button>') + '</div>';
    if (!/^local-/.test(id)) h += '<button class="lien danger" data-a="supprimerFiche" data-id="' + esc(id) + '">' + ic('poubelle', 18) + 'Supprimer cette fiche</button>';
    return h + '</div>';
  },
  monte: id => {
    const f = E.fiches[id]; if (!f) return;
    const c = couleurMat(f.matiere);
    $$('#fiche h2').forEach(x => { x.style.background = c[1]; x.style.color = c[0]; });
    $$('#fiche strong').forEach(x => { x.style.color = c[0]; });
  }
};
ACTIONS.ouvrirFiche = el => {
  const f = E.fiches[el.dataset.id];
  aller('fiche', el.dataset.id);
  if (f && !f.fiche) return ACTIONS.telechargerFiche(el);
};
ACTIONS.telechargerFiche = el => {
  const id = el.dataset.id;
  return serveur('ouvrirFiche', { id: id }).then(r => {
    Object.assign(E.fiches[id], { fiche: r.fiche, quiz: r.quiz, date: r.date || E.fiches[id].date, debloque: r.debloque, meilleurScore: r.meilleurScore });
    garder('fiches', E.fiches);
    if (E.ecran === 'fiche' && E.param === id) rendre();
  }).catch(err => { if (err.code !== 'code') toast(err.message); });
};
ACTIONS.pagesOubliees = el => { NF = { matiere: null, fichiers: [], ajout: el.dataset.id }; aller('nouvelle'); };
ACTIONS.changerMatiere = el => {
  const id = el.dataset.id;
  feuille('<h2>Changer la matière</h2><div style="display:flex;flex-wrap:wrap;gap:8px">' + MATIERES.map(m => '<button class="puce" data-a="poserMatiere" data-m="' + esc(m) + '">' + esc(m) + '</button>').join('') + '</div>');
  ACTIONS.poserMatiere = b => {
    fermerFeuille();
    const f = E.fiches[id];
    f.matiere = b.dataset.m; garder('fiches', E.fiches); rendre();
    if (/^local-/.test(id)) return;
    return serveur('changerMatiere', { id: id, matiere: f.matiere }).then(r => { f.date = r.date; garder('fiches', E.fiches); }).catch(err => toast(err.message));
  };
};
ACTIONS.supprimerFiche = el => {
  const f = E.fiches[el.dataset.id];
  confirmer('Supprimer « ' + f.titre + ' » ?', 'Papa pourra la récupérer dans la corbeille de son Drive pendant 30 jours.', () =>
    serveur('supprimerFiche', { id: f.id }).then(() => { delete E.fiches[f.id]; garder('fiches', E.fiches); aller('accueil'); toast('Fiche supprimée.'); })
      .catch(err => toast(err.message)), 'Supprimer');
};
ACTIONS.imprimer = () => window.print();
ACTIONS.copier = () => {
  const t = $('#fiche').innerText;
  const fin = () => toast('Fiche copiée !');
  if (navigator.clipboard) return navigator.clipboard.writeText(t).then(fin).catch(() => { copieSecours(t); fin(); });
  copieSecours(t); fin();
};
function copieSecours(t) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) { /* rien */ } a.remove(); }
ACTIONS.pdf = el => {
  const f = E.fiches[el.dataset.id];
  el.disabled = true; const avant = el.innerHTML; el.textContent = 'Préparation…';
  const score = f.meilleurScore !== null && f.meilleurScore !== undefined ? 'Quiz réussi : ' + f.meilleurScore + ' / ' + (f.quiz || []).length : '';
  return serveur('creerPdf', { html: $('#fiche').innerHTML, titre: f.titre, scoreTexte: score }).then(r => {
    const octets = Uint8Array.from(atob(r.base64), c => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([octets], { type: 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = r.nomFichier; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    toast('C’est téléchargé : ' + r.nomFichier, 5000);
  }).catch(err => { if (err.code !== 'code') toast(err.message + ' Tu peux aussi toucher « Imprimer » puis « Enregistrer en PDF ».', 6000); })
    .then(() => { el.disabled = false; el.innerHTML = avant; });
};
/* =====================================================================
   Le quiz d'une fiche, la révision du jour et les bilans
   ===================================================================== */
const BRAVOS = ['Bonne réponse !', 'Bien vu, l’éleveuse !', 'Dans le mille !', 'Exact, ça pousse bien !', 'Parfait, continue comme ça !'];
const RATES = ['Pas tout à fait.', 'Raté, mais on ne lâche rien !', 'Presque ! Regarde l’explication.', 'Pas grave, ça rentrera au prochain tour.'];
const DELAIS = ['demain', 'dans 3 jours', 'dans 1 semaine', 'dans 2 semaines', 'dans 1 mois'];
let Q = null;

function preparerQuestion(x) {
  return { qid: x.qid, fiche: x.fiche, question: x.q.question, explication: x.q.explication,
    choix: melanger(x.q.choix.map((t, j) => ({ texte: t, bon: j === x.q.bonne }))) };
}
ACTIONS.commencerQuiz = el => {
  const f = E.fiches[el.dataset.id];
  Q = { mode: 'quiz', ficheId: f.id, items: melanger(f.quiz).map(q => preparerQuestion({ qid: idQuestion(f.id, q), fiche: f, q: q })), i: 0, score: 0, erreurs: [], repondu: null };
  aller('quiz');
};
function htmlQuestion() {
  const it = Q.items[Q.i], r = Q.repondu;
  let h = '<h1 style="font-size:23px;line-height:1.25;margin:4px 0">' + esc(it.question) + '</h1><div style="display:flex;flex-direction:column;gap:10px">';
  it.choix.forEach((c, k) => {
    let cls = '', marque = '';
    if (r !== null) {
      if (c.bon) { cls = ' bon'; marque = ic('coche', 22, '#2F7D3B', 2.6); }
      else if (k === r) { cls = ' faux'; marque = ic('croix', 22, '#B42318', 2.6); }
    }
    h += '<button class="choix' + cls + '" data-a="repondre" data-k="' + k + '"' + (r !== null ? ' disabled' : '') + '><span class="l">' + 'ABCDE'[k] + '</span><span style="flex:1">' + esc(c.texte) + '</span>' + marque + '</button>';
  });
  h += '</div>';
  if (r !== null) {
    const juste = it.choix[r].bon;
    const e = Q.mode === 'revision' ? E.revision.etats[it.qid] : null;
    h += '<div class="retour ' + (juste ? 'ok' : 'ko') + '" role="status"><b>' + esc(Q.verdict) + '</b>' + esc(it.explication || '') +
      (e ? ' Cette question reviendra ' + DELAIS[juste ? e.b : 0] + '.' : '') + '</div>';
  }
  return h;
}
function htmlProgression(titre) {
  const n = Q.items.length;
  return '<div class="progression"><button class="rond" aria-label="Arrêter" data-a="quitterQuiz">' + ic('croix', 20, 'currentColor', 2.4) + '</button>' +
    '<div style="flex:1;display:flex;flex-direction:column;gap:6px">' + (titre ? '<span class="fred" style="font-size:19px">' + esc(titre) + '</span>' : '') +
    '<div class="barre"><div style="width:' + Math.round((Q.i + (Q.repondu !== null ? 1 : 0)) / n * 100) + '%"></div></div></div><span style="font-weight:800;font-size:14px">' + (Q.i + 1) + ' / ' + n + '</span></div>';
}
ECRANS.quiz = {
  vue: () => {
    if (!Q || Q.mode !== 'quiz') return '<div class="ecran"><div class="vide">Pas de quiz en cours.</div><button class="btn" data-a="retourAccueil">Mes fiches</button></div>';
    const f = E.fiches[Q.ficheId];
    return '<div class="ecran">' + htmlProgression('') +
      '<div style="display:flex;justify-content:space-between;gap:10px;font-size:13.5px;font-weight:800;color:#56625A"><span>' + esc(f ? f.titre : '') + '</span><span style="color:#2F7D3B;white-space:nowrap">' + pluriel(Q.score, 'bonne réponse', 'bonnes réponses') + '</span></div>' +
      htmlQuestion() + '<div class="espace"></div>' + (Q.repondu !== null ? '<button class="btn" data-a="suivante">' + (Q.i + 1 >= Q.items.length ? 'Voir mon résultat' : 'Question suivante') + '</button>' : '') + '</div>';
  }
};
ACTIONS.repondre = el => {
  if (!Q || Q.repondu !== null) return;
  const k = +el.dataset.k, it = Q.items[Q.i], juste = it.choix[k].bon;
  Q.repondu = k;
  Q.verdict = juste ? piocher(BRAVOS) : piocher(RATES);
  if (juste) Q.score++; else Q.erreurs.push(it);
  noterQuestion(it.qid, juste);
  if (Q.mode === 'revision') { const j = lire('jour'); j.i = Q.i + 1; j.score = Q.score; garder('jour', j); }
  if (navigator.vibrate && !juste) navigator.vibrate(120);
  rendre();
  const s = $('[data-a="suivante"]'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};
ACTIONS.suivante = () => {
  Q.repondu = null; Q.i++;
  if (Q.i < Q.items.length) { rendre(); return; }
  if (Q.mode === 'quiz') return finirQuiz();
  finirRevision();
};
ACTIONS.quitterQuiz = () => {
  const m = Q && Q.mode, id = Q && Q.ficheId;
  if (m === 'quiz' && Q.i > 0) return confirmer('Arrêter le quiz ?', 'Ton score ne sera pas compté.', () => aller('fiche', id), 'Arrêter');
  if (m === 'quiz') return aller('fiche', id);
  Q = null; aller('accueil'); synchroniser(true);
};

/* ---------------------------------------------------------------- Bilan du quiz */
function finirQuiz() {
  const f = E.fiches[Q.ficheId], total = Q.items.length, s = Q.score, reussi = s >= seuil(f);
  if (reussi) f.debloque = true;
  if (f.meilleurScore === null || f.meilleurScore === undefined || s > f.meilleurScore) f.meilleurScore = s;
  garder('fiches', E.fiches);
  Q.bilan = { total: total, score: s, reussi: reussi, recompense: null, attente: false };
  aller('bilan');
  if (/^local-/.test(f.id)) return;
  const envoi = { id: f.id, score: s, reussi: reussi };
  return serveur('enregistrerResultatQuiz', envoi).then(r => {
    f.date = r.date || f.date; garder('fiches', E.fiches);
    E.troupeau = r.troupeau || E.troupeau; garder('troupeau', E.troupeau);
    if (r.nouveau) { Q.bilan.recompense = r.nouveau; if (E.ecran === 'bilan') rendre(); }
    envoyerAttentes().catch(() => {});
  }).catch(err => {
    if (err.code === 'code') return;
    E.attenteQuiz.push(envoi); garder('attenteQuiz', E.attenteQuiz);
    Q.bilan.attente = true; if (E.ecran === 'bilan') rendre();
  });
}
function htmlRecompense(type) {
  const nouveaux = (E.troupeau.animaux || []).slice(type === 'vache+veau' ? -2 : -1);
  const n = (E.troupeau.animaux || []).length;
  return '<section style="border-radius:22px;overflow:hidden;background:#fff;border:2px solid #F0C27B"><div style="height:150px;background:linear-gradient(#DDEEF7 0 52%,#B9DC9C 52% 100%);display:flex;align-items:center;justify-content:center;gap:10px">' +
    nouveaux.map(a => vache(a.type === 'veau', a.type === 'veau' ? 110 : 160, a.nom)).join('') + '</div><div style="padding:12px 16px 14px;text-align:center;display:flex;flex-direction:column;gap:4px">' +
    nouveaux.map(a => '<span class="fred" style="font-size:20px;color:#8E4519">' + (a.type === 'veau' ? 'Un veau est né : ' + esc(a.nom) + ' !' : esc(a.nom) + ' rejoint ton troupeau !') + '</span>').join('') +
    '<span style="font-size:14px;color:#56625A">Ton troupeau compte maintenant ' + pluriel(n, 'animal', 'animaux') + '.' + (type === 'vache' ? ' Un sans-faute t’aurait aussi donné un veau.' : '') + '</span></div></section>';
}
ECRANS.bilan = {
  vue: () => {
    if (!Q || !Q.bilan) return '<div class="ecran"><button class="btn" data-a="retourAccueil">Mes fiches</button></div>';
    const b = Q.bilan, f = E.fiches[Q.ficheId] || { titre: '' };
    const msg = b.score === b.total ? 'Sans-faute ! Tu connais ta leçon sur le bout des sabots.' : b.reussi ? 'Bravo, quiz réussi ! Ta fiche est débloquée.' :
      'Il te faut ' + seuil(f) + ' bonnes réponses pour débloquer ta fiche. Même les meilleures éleveuses recommencent : relis-la et réessaie !';
    let h = '<div class="ecran" style="gap:14px"><div style="text-align:center;display:flex;flex-direction:column;gap:4px"><span style="font-size:14px;font-weight:800;color:#56625A">' + esc(f.titre) + '</span>' +
      '<span class="fred" style="font-size:64px;font-weight:700;color:' + (b.reussi ? '#2F7D3B' : '#B85C26') + ';line-height:1">' + b.score + ' / ' + b.total + '</span><span class="fred" style="font-size:20px">' + esc(msg) + '</span></div>';
    if (b.recompense) h += htmlRecompense(b.recompense);
    if (b.attente) h += '<div class="message info">Pas de réseau : ton résultat sera envoyé (avec ta Limousine si tu l’as gagnée) dès le retour du réseau.</div>';
    if (Q.erreurs.length) h += '<section class="carte" style="display:flex;flex-direction:column;gap:8px"><span class="fred" style="font-size:17px">À revoir</span>' +
      Q.erreurs.map(it => '<div><div style="font-size:14.5px">' + esc(it.question) + '</div><div style="font-size:14px;font-weight:800;color:#2F7D3B">' + esc((it.choix.find(c => c.bon) || {}).texte) + '</div></div>').join('') +
      '<span style="font-size:13px;color:#56625A">Ces questions reviendront dans ta révision du jour demain.</span></section>';
    h += '<div class="espace"></div>';
    if (b.reussi) h += '<div class="rangee"><button class="btn contour" data-a="versFiche">' + ic('pdf', 18) + 'Ma fiche</button><button class="btn neutre" data-a="refaireQuiz">Refaire le quiz</button></div>';
    else h += '<div class="rangee"><button class="btn contour" data-a="versFiche">Relire ma fiche</button><button class="btn neutre" data-a="refaireQuiz">Réessayer</button></div>';
    return h + '<button class="btn" data-a="retourAccueil">Retour à mes fiches</button></div>';
  }
};
ACTIONS.versFiche = () => aller('fiche', Q.ficheId);
ACTIONS.refaireQuiz = () => ACTIONS.commencerQuiz({ dataset: { id: Q.ficheId } });

/* ---------------------------------------------------------------- Révision du jour */
ECRANS.revision = {
  vue: () => {
    if (!Q || Q.mode !== 'revision') {
      const j = preparerRevisionDuJour();
      if (j.fini || !j.qids.length) { Q = { mode: 'revision', items: [], i: 0, score: j.score, erreurs: [], repondu: null }; return vueFinRevision(j); }
      const items = j.qids.map(questionParId).filter(Boolean).map(preparerQuestion);
      Q = { mode: 'revision', items: items, i: Math.min(j.i, items.length - 1), score: j.score, erreurs: [], repondu: null };
      if (j.i >= items.length) return vueFinRevision(j);
    }
    if (Q.fini) return vueFinRevision(lire('jour'));
    const it = Q.items[Q.i], c = couleurMat(it.fiche.matiere), e = E.revision.etats[it.qid];
    const ratee = Q.repondu === null && e && e.r > 0 && e.b === 0;
    const cases = compterCases();
    return '<div class="ecran">' + htmlProgression('Révision du jour') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="badge" style="background:' + c[0] + ';color:#fff">' + esc(it.fiche.matiere + ' · ' + it.fiche.titre.replace(/^[^–-]+[–-]\s*/, '')) + '</span>' +
      (ratee ? '<span class="badge" style="background:#FDE9DC;color:#9A3A0A">Ratée la dernière fois</span>' : '') + '</div>' + htmlQuestion() +
      (Q.repondu !== null ? '<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12.5px;font-weight:800;color:#56625A">Tes questions, de « à revoir » à « sues par cœur »</span>' + htmlCases(cases) + '</div>' : '') +
      '<div class="espace"></div>' + (Q.repondu !== null ? '<button class="btn" data-a="suivante">' + (Q.i + 1 >= Q.items.length ? 'Terminer' : 'Question suivante') + '</button>' : '') + '</div>';
  }
};
function htmlCases(c) {
  const noms = ['demain', '3 jours', '1 semaine', '2 sem.', 'sues'];
  return '<div class="boites">' + c.map((n, i) => '<div class="boite"' + (i === 0 ? ' style="background:#FDE9DC;color:#9A3A0A"' : i === 4 ? ' style="background:#E5F2E1;color:#1F5A2A"' : '') + '><b>' + n + '</b>' + noms[i] + '</div>').join('') + '</div>';
}
function finirRevision() {
  const j = lire('jour'); j.fini = true; j.score = Q.score; garder('jour', j);
  Q.fini = true;
  finirRevisionDuJour();
  rendre();
  envoyerAttentes().catch(() => {});
}
function vueFinRevision(j) {
  const n = (j && j.qids.length) || 0, s = serieActuelle();
  return '<div class="ecran" style="gap:16px"><div class="progression"><button class="rond" aria-label="Fermer" data-a="quitterQuiz">' + ic('croix', 20, 'currentColor', 2.4) + '</button><span class="fred" style="font-size:19px">Révision du jour</span></div>' +
    (n ? '<div style="text-align:center;display:flex;flex-direction:column;gap:6px;margin-top:10px">' + vache(false, 150, 'Une Limousine contente') +
      '<span class="fred" style="font-size:54px;color:#2F7D3B;line-height:1">' + j.score + ' / ' + n + '</span><span class="fred" style="font-size:20px">C’est fait pour aujourd’hui !</span>' +
      '<span style="color:#56625A;font-weight:700">' + (s ? 'Ta série : ' + pluriel(s, 'jour') + ' de révision d’affilée.' : '') + '</span></div>'
      : '<div class="carte vide">Rien à réviser pour l’instant : fais une fiche et son quiz, les questions arriveront ici.</div>') +
    '<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12.5px;font-weight:800;color:#56625A">Tes questions, de « à revoir » à « sues par cœur »</span>' + htmlCases(compterCases()) + '</div>' +
    '<div class="espace"></div><button class="btn" data-a="finRevisionAccueil">Retour à mes fiches</button></div>';
}
ACTIONS.finRevisionAccueil = () => { Q = null; aller('accueil'); synchroniser(true); };
/* =====================================================================
   Cartes mémoire et le pré (le troupeau de Limousines)
   ===================================================================== */
let CM = null;   /* { ficheId, toutes, type, paquet, retournee, sues } */
ACTIONS.ouvrirCartes = el => {
  const f = E.fiches[el.dataset.id];
  const toutes = cartesDe(f);
  CM = { ficheId: f.id, toutes: toutes, type: 'Tout', paquet: melanger(toutes), retournee: false, sues: 0 };
  aller('cartes');
};
ECRANS.cartes = {
  vue: () => {
    if (!CM) return '<div class="ecran"><button class="btn" data-a="retourAccueil">Mes fiches</button></div>';
    const f = E.fiches[CM.ficheId] || { matiere: 'Autre' }, c = couleurMat(f.matiere);
    const types = ['Vocabulaire', 'Dates', 'Personnages', 'Formules'].filter(t => CM.toutes.some(x => x.type === t));
    const total = CM.type === 'Tout' ? CM.toutes.length : CM.toutes.filter(x => x.type === CM.type).length;
    let h = '<div class="ecran"><div style="display:flex;align-items:center"><button class="lien" data-a="versFicheCartes">' + ic('retour', 20, 'currentColor', 2.4) + 'Ma fiche</button><div class="espace"></div>' +
      (CM.paquet.length ? '<span style="font-weight:800;font-size:14px">Carte ' + (total - CM.paquet.length + 1) + ' / ' + total + '</span>' : '') + '</div><h1 style="font-size:24px">Cartes mémoire</h1>';
    if (!CM.toutes.length) return h + '<div class="carte vide">Pas de carte dans cette fiche : il faut des mots en gras suivis de leur définition (« Mot : définition »).</div></div>';
    if (types.length > 1) h += '<div class="defile">' + ['Tout'].concat(types).map(t => '<button class="puce' + (t === CM.type ? ' on' : '') + '" data-a="typeCartes" data-t="' + t + '">' + t + '</button>').join('') + '</div>';
    if (!CM.paquet.length) {
      return h + '<div class="carte" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px">' + vache(false, 120) +
        '<span class="fred" style="font-size:22px">Paquet terminé !</span><span style="color:#56625A;font-weight:700">' + pluriel(CM.sues, 'carte sue', 'cartes sues') + ' du premier coup sur ' + total + '.</span></div>' +
        '<div class="espace"></div><button class="btn" data-a="melangerCartes">Recommencer le paquet</button></div>';
    }
    const k = CM.paquet[0];
    h += '<div class="pile"><div class="dessous" style="left:16px;right:16px;top:-10px;bottom:22px;background:#EFE6CF;transform:rotate(-2deg)"></div><div class="dessous" style="left:8px;right:8px;top:-4px;bottom:12px;background:#F6EBD3;transform:rotate(1.5deg)"></div>' +
      '<button class="carte-memoire' + (CM.retournee ? ' retournee' : '') + '" data-a="retourner" aria-label="' + (CM.retournee ? 'Carte retournée' : 'Retourner la carte') + '"><span class="badge" style="background:' + c[1] + ';color:' + c[0] + '">' + esc(k.type + ' · ' + f.matiere) + '</span>' +
      '<span class="fred" style="font-size:30px;color:' + c[0] + ';margin-top:8px;line-height:1.15">' + esc(k.recto) + '</span>' +
      (CM.retournee ? '<span style="height:2px;background:#F1EDDF;align-self:stretch;margin:4px 0"></span><span style="font-size:19px;line-height:1.45">' + esc(k.verso) + '</span>' : '') +
      '<span class="espace"></span><span style="align-self:center;font-size:13px;font-weight:700;color:#56625A">' + (CM.retournee ? 'Tu le savais ?' : 'Dis la réponse dans ta tête, puis touche la carte pour la retourner') + '</span></button></div>';
    h += '<div class="rangee" style="margin-top:6px"><button class="btn rouge" style="min-height:60px;border-radius:18px;font-size:17px" data-a="carteSue" data-ok="0"' + (CM.retournee ? '' : ' disabled') + '>Je ne savais pas</button>' +
      '<button class="btn" style="min-height:60px;border-radius:18px;font-size:17px" data-a="carteSue" data-ok="1"' + (CM.retournee ? '' : ' disabled') + '>Je savais</button></div>' +
      '<span style="font-size:13px;color:#56625A;text-align:center">Les cartes que tu ne savais pas reviennent à la fin du paquet.</span>';
    return h + '</div>';
  }
};
ACTIONS.versFicheCartes = () => aller('fiche', CM.ficheId);
ACTIONS.retourner = () => { if (!CM.retournee) { CM.retournee = true; rendre(); } };
ACTIONS.carteSue = el => {
  const k = CM.paquet.shift();
  if (el.dataset.ok === '1') { if (!k.ratee) CM.sues++; }
  else { k.ratee = true; CM.paquet.push(k); }
  CM.retournee = false;
  rendre();
};
ACTIONS.typeCartes = el => {
  CM.type = el.dataset.t;
  CM.paquet = melanger(CM.toutes.filter(x => CM.type === 'Tout' || x.type === CM.type)).map(x => Object.assign({}, x, { ratee: false }));
  CM.retournee = false; CM.sues = 0;
  rendre();
};
ACTIONS.melangerCartes = () => ACTIONS.typeCartes({ dataset: { t: CM.type } });

/* ---------------------------------------------------------------- Le pré */
ECRANS.pre = {
  rafraichissable: true,
  vue: () => {
    const a = E.troupeau.animaux || [];
    const vaches = a.filter(x => x.type === 'vache').length, veaux = a.length - vaches;
    /* places dans le pré : derrière la clôture (plus petites) puis devant */
    const rangs = [{ y: 92, t: 0.78 }, { y: 212, t: 1 }, { y: 128, t: 0.72 }, { y: 244, t: 0.95 }];
    const parRang = Math.max(4, Math.ceil(a.length / rangs.length));
    const echelle = a.length > 24 ? 0.7 : a.length > 16 ? 0.85 : 1;
    let pre = '<div class="pre"><svg width="100%" height="300" viewBox="0 0 354 300" preserveAspectRatio="none" style="position:absolute;inset:0" aria-hidden="true">' +
      '<circle cx="300" cy="48" r="22" fill="#F7D774"/><path d="M0 120 Q90 80 180 112 T354 104 V300 H0z" fill="#A9D18E"/><path d="M0 160 Q110 130 220 156 T354 150 V300 H0z" fill="#8CC174"/>' +
      '<g stroke="#A8743F" stroke-width="4" stroke-linecap="round"><path d="M0 196 H354"/><path d="M0 214 H354"/><path d="M24 184 V228M84 184 V228M144 184 V228M204 184 V228M264 184 V228M324 184 V228"/></g></svg>';
    a.forEach((x, i) => {
      const r = rangs[Math.floor(i / parRang) % rangs.length], pos = i % parRang;
      const gauche = 10 + (pos + 0.5) * (80 / parRang) + (Math.floor(i / parRang) % 2 ? 4 : 0);
      const l = Math.round((x.type === 'veau' ? 44 : 62) * r.t * echelle);
      pre += '<button class="animal" style="left:' + gauche.toFixed(1) + '%;top:' + r.y + 'px" data-a="voirAnimal" data-i="' + i + '">' + vache(x.type === 'veau', l, x.nom) + esc(x.nom) + '</button>';
    });
    if (!a.length) pre += '<div style="position:absolute;left:0;right:0;top:120px;text-align:center;font-weight:800;color:#1F5A2A">Ton pré attend sa première Limousine !</div>';
    pre += '</div>';
    const liste = a.slice().reverse().slice(0, 30).map(x => '<div class="ligne"><span style="flex:1;min-width:0"><b>' + esc(x.nom) + ' · ' + (x.type === 'veau' ? 'veau' : 'vache') + '</b><small>' +
      esc((x.source === 'maclasse' ? 'Exercice dans Ma classe : ' : '') + (x.fiche || '') + ' · ' + dateIsoCourte(x.date)) + '</small></span>' +
      '<span class="badge" style="background:' + (x.source === 'maclasse' ? '#EAF2FF;color:#1F4FA8' : '#E5F2E1;color:#1F5A2A') + '">' + (x.source === 'maclasse' ? 'Ma classe' : 'Fiches') + '</span></div>').join('');
    const bloquees = listeFiches().filter(f => !f.debloque && (f.quiz || []).length).sort((x, y) => (y.meilleurScore || 0) - (x.meilleurScore || 0));
    const prochaine = bloquees[0];
    return '<div class="ecran"><button class="lien" data-a="retourAccueil">' + ic('retour', 20, 'currentColor', 2.4) + 'Mes fiches</button>' +
      '<div><h1 style="font-size:26px">Mon pré</h1><span style="font-size:14px;color:#56625A;font-weight:700">' + (a.length ? pluriel(vaches, 'vache') + (veaux ? ' et ' + pluriel(veaux, 'veau', 'veaux') : '') : 'Pas encore d’animal') + '</span></div>' +
      pre + (liste ? '<section class="carte" style="padding:6px 16px">' + liste + '</section>' : '') +
      '<div class="message info">' + (prochaine ? 'Prochaine Limousine : réussis le quiz de « ' + esc(prochaine.titre) + ' »' + (prochaine.meilleurScore ? ' (meilleur score ' + prochaine.meilleurScore + '/' + prochaine.quiz.length + ', il en faut ' + seuil(prochaine) + ')' : '') + '.'
        : 'Prochaine Limousine : fais une nouvelle fiche et réussis son quiz. Un sans-faute donne aussi un veau !') + '</div></div>';
  }
};
ACTIONS.voirAnimal = el => {
  const x = E.troupeau.animaux[+el.dataset.i]; if (!x) return;
  feuille('<div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px">' + vache(x.type === 'veau', 150, x.nom) + '<h2 style="margin:0">' + esc(x.nom) + '</h2>' +
    '<p style="margin:0;color:#56625A">' + (x.type === 'veau' ? 'Veau gagné' : 'Vache gagnée') + ' le ' + esc(dateIsoCourte(x.date)) + (x.source === 'maclasse' ? ' dans « Ma classe »' : '') + '<br>grâce à « ' + esc(x.fiche || '') + ' »</p>' +
    '<button class="btn" style="margin-top:8px;min-width:200px" data-a="fermer">Fermer</button></div>');
};
/* =====================================================================
   Lancement
   ===================================================================== */
function demarrer() {
  if (!E.code) { aller('code'); return; }
  let ec = null;
  try { ec = JSON.parse(sessionStorage.getItem(LS + 'ecran') || 'null'); } catch (e) { ec = null; }
  /* après un rechargement, on revient sur l'écran simple où l'on était (les quiz en cours repartent de l'accueil) */
  if (ec && ['fiche', 'pre', 'accueil'].indexOf(ec.nom) >= 0 && (ec.nom !== 'fiche' || E.fiches[ec.param])) aller(ec.nom, ec.param);
  else if (ec && ec.nom === 'revision') aller('revision');
  else aller('accueil');
  synchroniser(true);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && E.code) synchroniser(true); });
window.addEventListener('online', () => { if (E.code) synchroniser(true); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
demarrer();
