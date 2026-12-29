import { both } from './ui'

export const feedback = both(
  {
    title: 'Give feedback', lead: 'Report a danger, a mistake or a missing movement, or tell us your idea. No account, no address: you get a code to follow your message.',
    what: 'What is it about?', kinds: { danger: 'A danger', error: 'A mistake', missing: 'A missing movement', idea: 'An idea', other: 'Something else', page: 'A proposed exercise' },
    dangerText: 'A movement shown here can hurt someone, or an instruction is unsafe. The page will say at once that a report is being examined.', emergency: 'If someone is hurt now, call the emergency number of your country first: 112 in Europe, 911 in North America.',
    page: 'Page', text: 'Your message', textHelp: 'Say what you saw and, if you can, what it should be. Do not write your name, your address or anything about your health.', left: '{n} characters left', website: 'Leave this empty',
    send: 'Send', sending: 'Sending…', sent: 'Thank you. Your message has arrived.', code: 'Its code: {x}', codeText: 'With this code you can read the answer on this page. It is also kept on this device.', another: 'Write another message', elsewhere: 'Write it on GitHub instead',
    write: 'You know this movement well? Write its page yourself.',
    follow: 'Follow a message', codeLabel: 'Code', look: 'Look', status: { new: 'Received, not read yet', open: 'Being examined', done: 'Done', refused: 'Closed without a change' }, reply: 'Answer', noReply: 'No answer yet.', on: 'Sent on {d}', mine: 'Sent from this device',
    delays: 'A reported danger is examined within 7 days, and the page is hidden if the danger is real. For the rest, there is no promised date: one volunteer reads the messages.',
  },
  {
    title: 'Donner un avis', lead: 'Signalez un danger, une erreur ou un mouvement manquant, ou proposez une idée. Sans compte et sans adresse : vous recevez un code pour suivre votre message.',
    what: 'De quoi s\'agit-il ?', kinds: { danger: 'Un danger', error: 'Une erreur', missing: 'Un mouvement manquant', idea: 'Une idée', other: 'Autre chose', page: 'Un exercice proposé' },
    dangerText: 'Un mouvement montré ici peut blesser quelqu\'un, ou une consigne est risquée. La fiche dira aussitôt qu\'un signalement est à l\'étude.', emergency: 'Si quelqu\'un est blessé en ce moment, appelez d\'abord les secours : 15 ou 112 en France, 112 en Europe.',
    page: 'Page', text: 'Votre message', textHelp: 'Dites ce que vous avez vu et, si possible, ce qu\'il faudrait. N\'écrivez ni votre nom, ni votre adresse, ni rien sur votre santé.', left: 'Encore {n} caractères', website: 'Laissez ce champ vide',
    send: 'Envoyer', sending: 'Envoi…', sent: 'Merci. Votre message est arrivé.', code: 'Son code : {x}', codeText: 'Avec ce code, vous lirez la réponse sur cette page. Il est aussi gardé sur cet appareil.', another: 'Écrire un autre message', elsewhere: 'L\'écrire plutôt sur GitHub',
    write: 'Vous connaissez bien ce mouvement ? Écrivez sa fiche vous-même.',
    follow: 'Suivre un message', codeLabel: 'Code', look: 'Voir', status: { new: 'Reçu, pas encore lu', open: 'À l\'étude', done: 'Traité', refused: 'Clos sans changement' }, reply: 'Réponse', noReply: 'Pas encore de réponse.', on: 'Envoyé le {d}', mine: 'Envoyés depuis cet appareil',
    delays: 'Un danger signalé est examiné sous 7 jours, et la fiche est masquée si le danger est réel. Pour le reste, aucune date n\'est promise : une seule personne, bénévole, lit les messages.',
  },
  process.env.WORDS_feedback,
)
