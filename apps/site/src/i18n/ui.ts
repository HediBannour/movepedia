import type { Language } from '@movepedia/data'

/** Every word of the interface. French must have exactly the keys of English: a missing one stops the build. */
const en = {
  site: { name: 'Movepedia', tagline: 'The free, open encyclopedia of human movement' },
  nav: { exercises: 'Exercises', muscles: 'Muscles', program: 'Programme', log: 'Log', tools: 'Tools', guides: 'Guides', menu: 'Menu', main: 'Main menu', skip: 'Skip to content', languageLabel: 'Lire en français', languages: 'Language', unfinished: 'This translation is not finished: a person has read {n} % of it. The rest was translated by a machine, or is still in English.', inTwo: 'This page works in English and in French only, for now.', comfort: 'Comfort', comfortOn: 'Larger text and stronger contrast', theme: 'Theme', home: 'Home', search: 'Search' },
  footer: { about: 'About', open: 'Open data and API', feedback: 'Give feedback', roadmap: 'Roadmap', assistant: 'Assistant', account: 'Account', favorites: 'Favourites', offline: 'Use without a network', privacy: 'Privacy', legal: 'Legal notice', licences: 'Licences and credits', accessibility: 'Accessibility', promise: 'Free for everyone. No ads, no subscription, no sign-up needed.', use: 'Movepedia informs and supports the physical activity of people who are not trying to treat an illness, an injury or pain. It does not replace a health professional.', words: 'Texts and data: CC BY 4.0. Code: MIT.' },
  home: {
    title: 'See how to move',
    lead: '{n} exercises and tests, {seen} of them in 3D. Turn them, slow them down, see which muscles work and which mistakes to avoid.',
    search: 'Which exercise are you looking for?',
    placeholder: 'squat, push-up…',
    go: 'Search',
    muscle: 'Choose a muscle',
    muscleText: 'Pick the part of the body that you want to move.',
    start: 'Good places to start',
    startText: 'The movements that most people look for.',
    all: 'See all {n} exercises', practices: 'By discipline', few: '{n}, incomplete',
    home: 'At home, without equipment',
    homeText: 'Nothing to buy: the floor and your own weight.',
    more: 'And also',
    program: 'Build a programme',
    programText: 'Say how much time and what equipment you have. You get sessions that explain their choices.',
    log: 'Keep a log',
    logText: 'Write down your sessions. Everything stays on your device.',
    tools: 'Use the tools',
    toolsText: 'Timer, weights to load, effort zones, energy needs.',
    guides: 'Read the guides',
    guidesText: 'Warm-up, breathing, recovery: short texts with their sources.',
    pause: 'Pause the movement',
    play: 'Play the movement',
  },
  list: {
    title: 'Exercises', lead: 'Search by name, or combine filters.', search: 'Search', placeholder: 'Name, muscle, equipment…', filters: 'Filters', clear: 'Clear filters', results: { one: '{n} exercise', other: '{n} exercises' }, none: 'No exercise matches.', noneHelp: 'Remove a filter, or try another word.', more: 'Show more', toResults: 'Go to the results', muscle: 'Muscle', equipment: 'Equipment I have', place: 'Place', level: 'Level', position: 'Position', goal: 'Goal', practice: 'Discipline', pattern: 'Movement', any: 'Any', noscript: 'Filters need JavaScript. Here is the whole list.', favorites: 'My favourites only', seen: 'With 3D animation only', everything: 'All names on one page', inEnglish: 'See all {n} exercises in English', groups: 'Kinds of movement', noPicture: 'No animation yet',
  },
  exercise: {
    steps: 'How to do it', breathing: 'Breathing', cautions: 'Take care', mistakes: 'Common mistakes', mistakesText: 'Choose one to see it next to the good form.', good: 'Good form', compare: 'Side by side', fix: 'What to do', muscles: 'Muscles', primary: 'Main muscles', secondary: 'Helping muscles', stretched: 'Stretched muscles', massaged: 'Massaged muscles', involved: 'Other muscles involved', rest: 'No muscle to train here: the aim is to breathe and to let go.', estimate: 'Estimated from the movement, not measured on people.', facts: 'In short', level: 'Level', equipment: 'Equipment', position: 'Position', goals: 'Goals', practices: 'Discipline', pattern: 'Movement', other: 'Other names', angles: 'Joint angles in the animation', anglesText: 'Angles that the animation goes through, rounded to 5°. They are not a target.', joint: 'Joint', from: 'From', to: 'To', easier: 'Easier', harder: 'Harder', others: 'See the {n} others', alternatives: 'Instead of this exercise', evidence: 'Scientific references', noEvidence: 'No scientific reference has been checked for this page yet.', sources: 'Where this page comes from', unreviewed: 'Not reviewed yet', unreviewedText: 'Written with the help of an AI. No person has reviewed this page yet.', checked: 'Not reviewed yet, checked by an AI', checkedText: 'Written with the help of an AI, then checked by an AI ({by}) on {on}: the words, the muscles and the mistakes were compared with the movement, and corrected where needed. No person has reviewed this page yet.', peer: 'Reviewed by {by} on {on}', professional: 'Approved by {by}, {profession}, on {on}', report: 'Report a mistake or a danger', alert: 'A danger was reported on this page. We are looking into it.', add: 'Add to a programme', favorite: 'Add to favourites', favoriteOff: 'Remove from favourites', share: 'Share', copied: 'Link copied', listen: 'Listen', stopListening: 'Stop', oneSided: 'One side at a time', animation: 'Animation', data: 'Data of this page (JSON)', download: 'Download', saved: 'Saved', noAnimation: 'This exercise has no animation yet.', noAnimationText: 'Would you like to make one? A movement is written as text.', id: 'Identifier',
  },
  player: {
    label: '3D animation: {name}', play: 'Play', pause: 'Pause', slower: 'Speed', back: 'Previous picture', next: 'Next picture', time: 'Place in the movement', front: 'Front', side: 'Side', behind: 'Back', best: 'Best view', zoomIn: 'Zoom in', zoomOut: 'Zoom out', deep: 'See deep muscles', body: 'Body', bodies: { female: 'Female', male: 'Male', 'female-large': 'Female, larger body', 'male-large': 'Male, larger body', 'female-old': 'Female, older body', 'male-old': 'Male, older body' }, shapeNote: 'This body changes the picture, not the exercise: nothing here was adapted or reviewed for a particular person.', loading: 'Loading the 3D figure…', start: 'Show in 3D', failed: 'The 3D figure could not be loaded.', retry: 'Try again', unsupported: 'Your browser cannot show 3D. Here are three moments of the movement.', help: 'Drag to turn. Click a muscle to know its name.', keys: 'Keyboard: arrows turn, + and − zoom, space pauses, comma and full stop move picture by picture.', view: 'View', see: 'See its exercises', wrong: 'Mistake', close: 'Close', export: 'Save as a file', full: 'Full screen',
  },
  muscles: { title: 'Muscles', lead: 'Turn the body and click a muscle, or choose it in the list.', role: 'What it does', daily: 'In everyday life', exercises: 'Exercises that work it most', also: 'It also helps in', all: 'See all', parts: 'Parts', where: 'Where it is', map: 'Body to click', stretch: 'Stretches and mobility', chosen: 'Chosen muscle', none: 'Click a muscle on the body.', back: 'All muscles', count: '{n} exercises' },
  common: { offline: 'The list could not be loaded. Check your connection, then load the page again.', save: 'Save', cancel: 'Cancel', remove: 'Remove', edit: 'Edit', done: 'Done', close: 'Close', loading: 'Loading…', error: 'Something went wrong. Try again.', second: 'second version, changed on {d}', print: 'Print', seconds: 'seconds', minutes: 'minutes', reps: 'reps', times: 'times' },
} as const

export type Shape<T> = { [K in keyof T]: T[K] extends string ? string : T[K] extends number ? number : Shape<T[K]> }
export type Ui = Shape<typeof en>

const fr: Ui = {
  site: { name: 'Movepedia', tagline: 'L\'encyclopédie libre et gratuite du mouvement humain' },
  nav: { exercises: 'Exercices', muscles: 'Muscles', program: 'Programme', log: 'Carnet', tools: 'Outils', guides: 'Guides', menu: 'Menu', main: 'Menu principal', skip: 'Aller au contenu', languageLabel: 'Read in English', languages: 'Langue', unfinished: 'Cette traduction n\'est pas finie : une personne en a relu {n} %. Le reste vient d\'une machine, ou est encore en anglais.', inTwo: 'Cette page ne marche qu\'en français et en anglais, pour l\'instant.', comfort: 'Confort', comfortOn: 'Texte plus grand et contraste renforcé', theme: 'Thème', home: 'Accueil', search: 'Rechercher' },
  footer: { about: 'À propos', open: 'Données ouvertes et API', feedback: 'Donner un avis', roadmap: 'Feuille de route', assistant: 'Assistant', account: 'Compte', favorites: 'Favoris', offline: 'Utiliser sans réseau', privacy: 'Confidentialité', legal: 'Mentions légales', licences: 'Licences et crédits', accessibility: 'Accessibilité', promise: 'Gratuit pour tous. Sans publicité, sans abonnement, sans inscription obligatoire.', use: 'Movepedia informe et accompagne l\'activité physique de personnes qui ne cherchent pas à traiter une maladie, une blessure ou une douleur. Le site ne remplace pas un professionnel de santé.', words: 'Textes et données : CC BY 4.0. Code : MIT.' },
  home: {
    title: 'Voyez comment bouger',
    lead: '{n} exercices et tests, dont {seen} en 3D. Tournez autour, ralentissez, voyez quels muscles travaillent et quelles erreurs éviter.',
    search: 'Quel exercice cherchez-vous ?',
    placeholder: 'squat, pompe…',
    go: 'Chercher',
    muscle: 'Choisir un muscle',
    muscleText: 'Partez de la zone du corps que vous voulez faire travailler.',
    start: 'Pour commencer',
    startText: 'Les mouvements les plus recherchés.',
    all: 'Voir les {n} exercices', practices: 'Par discipline', few: '{n}, à compléter',
    home: 'Chez soi, sans matériel',
    homeText: 'Rien à acheter : le sol et le poids du corps.',
    more: 'Et aussi',
    program: 'Créer un programme',
    programText: 'Indiquez votre temps et votre matériel. Vous obtenez des séances qui expliquent leurs choix.',
    log: 'Tenir un carnet',
    logText: 'Notez vos séances. Tout reste sur votre appareil.',
    tools: 'Utiliser les outils',
    toolsText: 'Minuteur, disques à charger, zones d\'effort, besoins en énergie.',
    guides: 'Lire les guides',
    guidesText: 'Échauffement, respiration, récupération : des textes courts avec leurs sources.',
    pause: 'Mettre le mouvement en pause',
    play: 'Lancer le mouvement',
  },
  list: {
    title: 'Exercices', lead: 'Cherchez par nom, ou combinez les filtres.', search: 'Rechercher', placeholder: 'Nom, muscle, matériel…', filters: 'Filtres', clear: 'Effacer les filtres', results: { one: '{n} exercice', other: '{n} exercices' }, none: 'Aucun exercice ne correspond.', noneHelp: 'Retirez un filtre, ou essayez un autre mot.', more: 'En voir plus', toResults: 'Aller aux résultats', muscle: 'Muscle', equipment: 'Matériel dont je dispose', place: 'Lieu', level: 'Niveau', position: 'Position', goal: 'Objectif', practice: 'Discipline', pattern: 'Mouvement', any: 'Peu importe', noscript: 'Les filtres demandent JavaScript. Voici la liste complète.', favorites: 'Mes favoris seulement', seen: 'Avec animation 3D seulement', everything: 'Tous les noms sur une page', inEnglish: 'Voir les {n} exercices en anglais', groups: 'Sortes de mouvement', noPicture: 'Pas encore d\'animation',
  },
  exercise: {
    steps: 'Comment faire', breathing: 'Respiration', cautions: 'Précautions', mistakes: 'Erreurs fréquentes', mistakesText: 'Choisissez-en une pour la voir à côté du bon geste.', good: 'Bon geste', compare: 'Côte à côte', fix: 'Que faire', muscles: 'Muscles', primary: 'Muscles principaux', secondary: 'Muscles qui aident', stretched: 'Muscles étirés', massaged: 'Muscles massés', involved: 'Autres muscles concernés', rest: 'Aucun muscle à faire travailler ici : le but est de respirer et de relâcher.', estimate: 'Estimation d\'après le mouvement, non mesurée sur des personnes.', facts: 'En bref', level: 'Niveau', equipment: 'Matériel', position: 'Position', goals: 'Objectifs', practices: 'Discipline', pattern: 'Mouvement', other: 'Autres noms', angles: 'Angles des articulations dans l\'animation', anglesText: 'Angles parcourus par l\'animation, arrondis à 5°. Ce n\'est pas un objectif à atteindre.', joint: 'Articulation', from: 'De', to: 'À', easier: 'Plus facile', harder: 'Plus difficile', others: 'Voir les {n} autres', alternatives: 'À la place de cet exercice', evidence: 'Références scientifiques', noEvidence: 'Aucune référence scientifique n\'a encore été vérifiée pour cette fiche.', sources: 'D\'où vient cette fiche', unreviewed: 'Pas encore relue', unreviewedText: 'Écrite avec l\'aide d\'une IA. Aucune personne n\'a encore relu cette fiche.', checked: 'Pas encore relue, vérifiée par une IA', checkedText: 'Écrite avec l\'aide d\'une IA, puis vérifiée par une IA ({by}) le {on} : le texte, les muscles et les erreurs ont été comparés au mouvement, et corrigés au besoin. Aucune personne n\'a encore relu cette fiche.', peer: 'Relue par {by} le {on}', professional: 'Validée par {by}, {profession}, le {on}', report: 'Signaler une erreur ou un danger', alert: 'Un danger a été signalé sur cette fiche. Nous l\'examinons.', add: 'Ajouter à un programme', favorite: 'Ajouter aux favoris', favoriteOff: 'Retirer des favoris', share: 'Partager', copied: 'Lien copié', listen: 'Écouter', stopListening: 'Arrêter', oneSided: 'Un côté à la fois', animation: 'Animation', data: 'Données de cette fiche (JSON)', download: 'Télécharger', saved: 'Enregistré', noAnimation: 'Cet exercice n\'a pas encore d\'animation.', noAnimationText: 'Voulez-vous en créer une ? Un mouvement s\'écrit sous forme de texte.', id: 'Identifiant',
  },
  player: {
    label: 'Animation 3D : {name}', play: 'Lecture', pause: 'Pause', slower: 'Vitesse', back: 'Image précédente', next: 'Image suivante', time: 'Position dans le mouvement', front: 'Face', side: 'Profil', behind: 'Dos', best: 'Meilleure vue', zoomIn: 'Rapprocher', zoomOut: 'Éloigner', deep: 'Voir les muscles profonds', body: 'Corps', bodies: { female: 'Femme', male: 'Homme', 'female-large': 'Femme, corps plus rond', 'male-large': 'Homme, corps plus rond', 'female-old': 'Femme âgée', 'male-old': 'Homme âgé' }, shapeNote: 'Cette silhouette change l\'image, pas l\'exercice : rien ici n\'a été adapté ni relu pour une personne en particulier.', loading: 'Chargement de la figure 3D…', start: 'Afficher en 3D', failed: 'La figure 3D n\'a pas pu être chargée.', retry: 'Réessayer', unsupported: 'Votre navigateur ne peut pas afficher la 3D. Voici trois moments du mouvement.', help: 'Glissez pour tourner. Cliquez sur un muscle pour connaître son nom.', keys: 'Clavier : flèches pour tourner, + et − pour zoomer, espace pour la pause, virgule et point pour avancer image par image.', view: 'Vue', see: 'Voir ses exercices', wrong: 'Erreur', close: 'Fermer', export: 'Enregistrer un fichier', full: 'Plein écran',
  },
  muscles: { title: 'Muscles', lead: 'Tournez le corps et cliquez sur un muscle, ou choisissez-le dans la liste.', role: 'À quoi il sert', daily: 'Au quotidien', exercises: 'Exercices qui le font le plus travailler', also: 'Il aide aussi dans', all: 'Tout voir', parts: 'Parties', where: 'Où il se trouve', map: 'Corps à cliquer', stretch: 'Étirements et mobilité', chosen: 'Muscle choisi', none: 'Cliquez sur un muscle du corps.', back: 'Tous les muscles', count: '{n} exercices' },
  common: { offline: 'La liste n\'a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page.', save: 'Enregistrer', cancel: 'Annuler', remove: 'Retirer', edit: 'Modifier', done: 'Terminé', close: 'Fermer', loading: 'Chargement…', error: 'Un problème est survenu. Réessayez.', second: 'deuxième version, modifiée le {d}', print: 'Imprimer', seconds: 'secondes', minutes: 'minutes', reps: 'rép.', times: 'fois' },
}

/** The words of a table made ready for a language. `said` has the same shape: what is missing there stays as it is. */
function deep<T>(x: T, language: Language, said?: unknown): T {
  if (typeof x === 'string') return typeset(typeof said === 'string' ? said : x, language) as T
  const of = (k: string | number) => (said as Record<string, unknown> | undefined)?.[k]
  if (Array.isArray(x)) return x.map((y, i) => deep(y as unknown, language, of(i))) as T
  return typeof x === 'object' && x !== null ? (Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v as unknown, language, of(k))])) as T) : x
}
/** Curved apostrophes everywhere. French also sets a no-break space before ; : ? ! and inside guillemets. */
export function typeset(text: string, language: Language) {
  const curved = text.replace(/([\p{L}\p{N}])'(?=[\p{L}\p{N}])/gu, '$1\u2019')
  return language === 'fr' ? curved.replace(/ ([;:?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : curved
}
/**
 * The words of one page: same keys in both languages. Translators add the others: `more` is what they said, as JSON by language.
 * It comes from astro.config.mjs, and is undefined everywhere else and as long as no language is added.
 */
export const both = <const T>(en: T, fr: Shape<T>, more?: string): Record<Language, Shape<T>> => ({
  en: deep(en as Shape<T>, 'en'), fr: deep(fr, 'fr'),
  ...(more && Object.fromEntries(Object.entries(JSON.parse(more) as Record<string, unknown>).map(([l, said]) => [l, deep(en as Shape<T>, l as Language, said)]))),
})
export const ui: Record<Language, Ui> = both(en, fr, process.env.WORDS_ui)

/** What stands between a name and its value: "Page: push-up", "Page : pompes". */
export const colon = (language: Language) => (language === 'fr' ? '\u00a0: ' : ': ')

/** Which form a count takes: "1 exercise", "2 exercises". */
export const plural = (n: number, language: Language) => (new Intl.PluralRules(language).select(n) === 'one' ? 'one' : 'other')

/** Fills the places in a sentence: fill('{n} exercises', { n: 3 }). */
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))
