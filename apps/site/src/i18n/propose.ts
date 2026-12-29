import { both } from './ui'

export const propose = both(
  {
    title: 'Propose an exercise', lead: 'Write the page of an exercise that is missing. No account: you get a code to follow your proposal.',
    rules: 'Before you write', rule: ['Write with your own words. Never copy a site, a book or an application.', 'Promise nothing about health: no treatment, no "good for back pain".', 'A person reads every proposal. It is published, completed or refused, with a reason. Nothing appears on the site before that.'],
    name: 'Name of the exercise', known: 'These pages exist already. Is it one of them?', aliases: 'Other names', aliasesHelp: 'Separated by commas. You can leave this empty.',
    position: 'Position', level: 'Level', measure: 'It is counted in', measures: { reps: 'Repetitions', time: 'Time', distance: 'Distance' }, choose: 'Choose…', oneSided: 'One arm or one leg at a time',
    goals: 'What it is for', equipment: 'Equipment', main: 'Muscles that work most', helping: 'Muscles that help', add: 'Add…', remove: 'Remove {x}',
    steps: 'Steps', stepsHelp: 'Three to six short orders, from the starting position to the end.', step: 'Step {n}', addStep: 'Add a step', removeStep: 'Remove the last step',
    mistakes: 'Usual mistakes', mistakesHelp: 'What people often do wrong, and how to correct it. You can leave this empty.',
    own: 'I wrote this text myself, and I allow Movepedia to publish it under the free licence CC BY 4.0, under the name "Movepedia".',
    send: 'Send my proposal', sending: 'Sending…', missing: 'Still missing: {x}.', kept: 'What you write is kept in this tab until you send it.', clear: 'Erase everything',
    sent: 'Thank you. Your proposal has arrived.', codeText: 'Look at this code on the page "Give feedback" to read the decision. It is also kept on this device.', follow: 'Follow my proposal', another: 'Propose another exercise', website: 'Leave this empty',
  },
  {
    title: 'Proposer un exercice', lead: 'Écrivez la fiche d\'un exercice qui manque. Sans compte : vous recevez un code pour suivre votre proposition.',
    rules: 'Avant d\'écrire', rule: ['Écrivez avec vos propres mots. Ne copiez jamais un site, un livre ou une application.', 'Ne promettez rien pour la santé : pas de traitement, pas de « bon pour le mal de dos ».', 'Une personne lit chaque proposition. Elle est publiée, complétée ou refusée, avec une raison. Rien n\'apparaît sur le site avant.'],
    name: 'Nom de l\'exercice', known: 'Ces fiches existent déjà. Est-ce l\'une d\'elles ?', aliases: 'Autres noms', aliasesHelp: 'Séparés par des virgules. Vous pouvez laisser ce champ vide.',
    position: 'Position', level: 'Niveau', measure: 'Il se compte en', measures: { reps: 'Répétitions', time: 'Temps', distance: 'Distance' }, choose: 'Choisir…', oneSided: 'Un bras ou une jambe à la fois',
    goals: 'À quoi il sert', equipment: 'Matériel', main: 'Muscles qui travaillent le plus', helping: 'Muscles qui aident', add: 'Ajouter…', remove: 'Retirer {x}',
    steps: 'Étapes', stepsHelp: 'Trois à six consignes courtes, de la position de départ à la fin.', step: 'Étape {n}', addStep: 'Ajouter une étape', removeStep: 'Retirer la dernière étape',
    mistakes: 'Erreurs fréquentes', mistakesHelp: 'Ce que l\'on fait souvent mal, et comment le corriger. Vous pouvez laisser ce champ vide.',
    own: 'J\'ai écrit ce texte moi-même et j\'autorise Movepedia à le publier sous la licence libre CC BY 4.0, au nom de « Movepedia ».',
    send: 'Envoyer ma proposition', sending: 'Envoi…', missing: 'Il manque encore : {x}.', kept: 'Ce que vous écrivez est gardé dans cet onglet jusqu\'à l\'envoi.', clear: 'Tout effacer',
    sent: 'Merci. Votre proposition est arrivée.', codeText: 'Cherchez ce code sur la page « Donner un avis » pour lire la décision. Il est aussi gardé sur cet appareil.', follow: 'Suivre ma proposition', another: 'Proposer un autre exercice', website: 'Laissez ce champ vide',
  },
  process.env.WORDS_propose,
)
