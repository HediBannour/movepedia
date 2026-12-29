import { both } from './ui'

export const roadmap = both(
  {
    title: 'Roadmap', lead: 'What comes next, what is missing, and what has changed. Votes inform our choices; they do not make them.',
    ideas: 'Next', status: { idea: 'Idea', planned: 'Decided', doing: 'In progress', done: 'Done' }, votes: { one: '{n} vote', other: '{n} votes' }, vote: 'Vote for “{x}”', unvote: 'Take back my vote for “{x}”', voteShort: 'Vote', voted: 'Voted',
    account: 'One person, one vote: voting needs an account, without a name or an e-mail address.', open: 'Open an account', noVotes: 'Votes cannot be read at the moment.',
    wanted: 'Movements still missing', wantedText: 'These movements are known and expected, but nobody has written or animated them yet.', propose: 'Name another missing movement', write: 'Write the page of an exercise', changes: 'What has changed',
  },
  {
    title: 'Feuille de route', lead: 'Ce qui vient ensuite, ce qui manque et ce qui a changé. Les votes éclairent nos choix, sans décider à notre place.',
    ideas: 'La suite', status: { idea: 'Idée', planned: 'Décidé', doing: 'En cours', done: 'Fait' }, votes: { one: '{n} vote', other: '{n} votes' }, vote: 'Voter pour « {x} »', unvote: 'Retirer mon vote pour « {x} »', voteShort: 'Voter', voted: 'Voté',
    account: 'Une personne, un vote : il faut un compte pour voter, sans nom ni adresse e-mail.', open: 'Ouvrir un compte', noVotes: 'Les votes ne peuvent pas être lus pour le moment.',
    wanted: 'Mouvements encore manquants', wantedText: 'Ces mouvements sont connus et attendus, mais personne ne les a encore écrits ou animés.', propose: 'Citer un autre mouvement manquant', write: 'Écrire la fiche d\'un exercice', changes: 'Ce qui a changé',
  },
  process.env.WORDS_roadmap,
)
