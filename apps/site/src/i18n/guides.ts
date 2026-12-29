import { both } from './ui'

export const guides = both(
  {
    title: 'Guides', lead: 'Short texts. Each number comes from a study that you can open, with the exact words that support it.',
    practice: 'In practice', practiceText: 'Advice from practice. No study is cited for it.', exercises: 'Exercises for this', all: 'All the guides', next: 'Read also',
    unreviewed: 'Written with the help of an AI. No health professional has reviewed this guide yet.', abstract: 'only the abstract of the study was read', full: 'the whole text was read',
    levels: { 'meta-analysis': 'Meta-analysis', 'systematic-review': 'Systematic review', trial: 'Trial', observational: 'Observational study', consensus: 'Expert consensus', review: 'Narrative review', expert: 'Official or expert text' },
    howTitle: 'How strong is a study?', how: 'From the strongest to the weakest: a meta-analysis adds up several trials, a trial compares groups drawn by lot, an observational study only watches, a consensus gives the opinion of experts.',
    care: 'These guides are for people in good health. Pain, illness, pregnancy or a recent operation: ask a health professional.', open: 'Open the study',
  },
  {
    title: 'Guides', lead: 'Des textes courts. Chaque chiffre vient d\'une étude que vous pouvez ouvrir, avec les mots exacts qui l\'appuient.',
    practice: 'En pratique', practiceText: 'Des conseils tirés de la pratique. Aucune étude n\'est citée pour eux.', exercises: 'Exercices pour cela', all: 'Tous les guides', next: 'À lire aussi',
    unreviewed: 'Écrit avec l\'aide d\'une IA. Aucun professionnel de santé n\'a encore relu ce guide.', abstract: 'seul le résumé de l\'étude a été lu', full: 'le texte entier a été lu',
    levels: { 'meta-analysis': 'Méta-analyse', 'systematic-review': 'Revue systématique', trial: 'Essai', observational: 'Étude d\'observation', consensus: 'Consensus d\'experts', review: 'Revue narrative', expert: 'Texte officiel ou d\'experts' },
    howTitle: 'Que vaut une étude ?', how: 'De la plus solide à la plus fragile : une méta-analyse additionne plusieurs essais, un essai compare des groupes tirés au sort, une étude d\'observation ne fait que regarder, un consensus donne l\'avis d\'experts.',
    care: 'Ces guides s\'adressent à des personnes en bonne santé. Douleur, maladie, grossesse ou opération récente : demandez à un professionnel de santé.', open: 'Ouvrir l\'étude',
  },
  process.env.WORDS_guides,
)

export const tests = both(
  {
    lead: 'Four tests to follow yourself over the months. They give no diagnosis and no mark: only compare with your own results.', alone: 'To do at home', need: 'You need', how: 'How to do it', care: 'Take care', change: 'What change counts', source: 'Protocol and studies', shown: 'See the movement in 3D',
    left: 'Left', right: 'Right', result: 'Result', day: 'Day', save: 'Save the result', saved: 'Result saved on this device.', bad: 'Type a number between 0 and {n}.', units: { seconds: 'seconds', reps: 'times', cm: 'cm' },
    go: 'Start the clock', stop: 'Stop', fill: 'Use for', chair: 'Start 30 seconds', chairGo: 'Go!', chairDone: 'Time! Write down how many.', soon: 'Get ready: {n}',
    history: 'Your results', side: 'Side', since: 'Since {d}:', more: '{n} more', less: '{n} less', same: 'no change', chance: 'This can come from chance alone.', real: 'This is more than chance alone usually explains.', table: 'See the numbers', date: 'Date', first: 'Save a second result later, a month from now for example, to see a change.', remove: 'Remove the last result',
    pro: 'With a professional', proText: 'These tests need training, an instrument, or someone to hold you. Movepedia shows the movement, not how to read the result.', none: 'We have not checked a published protocol for this test yet.',
  },
  {
    lead: 'Quatre tests pour suivre votre évolution au fil des mois. Ils ne donnent ni diagnostic ni note : comparez seulement avec vos propres résultats.', alone: 'À faire chez soi', need: 'Il vous faut', how: 'Comment faire', care: 'Précaution', change: 'Quel changement compte', source: 'Protocole et études', shown: 'Voir le mouvement en 3D',
    left: 'Gauche', right: 'Droite', result: 'Résultat', day: 'Jour', save: 'Enregistrer le résultat', saved: 'Résultat enregistré sur cet appareil.', bad: 'Entrez un nombre entre 0 et {n}.', units: { seconds: 'secondes', reps: 'fois', cm: 'cm' },
    go: 'Lancer le chronomètre', stop: 'Arrêter', fill: 'Utiliser pour', chair: 'Lancer 30 secondes', chairGo: 'Allez !', chairDone: 'Temps écoulé ! Notez le nombre.', soon: 'Préparez-vous : {n}',
    history: 'Vos résultats', side: 'Côté', since: 'Depuis le {d} :', more: '{n} de plus', less: '{n} de moins', same: 'aucun changement', chance: 'Cela peut venir du seul hasard.', real: 'C\'est plus que ce que le hasard explique d\'habitude.', table: 'Voir les nombres', date: 'Date', first: 'Enregistrez un deuxième résultat plus tard, dans un mois par exemple, pour voir un changement.', remove: 'Retirer le dernier résultat',
    pro: 'Avec un professionnel', proText: 'Ces tests demandent une formation, un instrument ou quelqu\'un pour vous tenir. Movepedia montre le mouvement, pas la façon de lire le résultat.', none: 'Nous n\'avons pas encore vérifié de protocole publié pour ce test.',
  },
  process.env.WORDS_tests,
)
