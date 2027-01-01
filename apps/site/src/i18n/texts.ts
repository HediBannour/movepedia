import { both } from './ui'

export const texts = both(
  {
    contact: 'To write to the person responsible for the site and for your data: {x}.', noContact: 'The address of the person responsible for the site and for your data will be published here before the site opens. Until then, use the feedback page.',
    anonymous: 'Movepedia is published by a person who earns nothing from it. As French law allows, they stay anonymous here: our host knows their name.',
    repository: 'The whole project is public:', noRepository: 'The public repository opens together with the site. Until then, the feedback page is the way in.',
    donations: 'If you want to share the costs, you can give here: {x}. The accounts are public. A gift buys nothing: no badge, no extra function, no say in what the pages tell.', noDonations: 'Movepedia does not take money. An hour of review is worth more.',
    font: 'the letters of the site', packages: 'Programs inside the site', packagesText: 'These free programs run in your browser or on our server.', all: 'Full list with the text of the licences',
    quiet: 'On this browser, do not count my visits and do not send errors.',
    dataset: 'Movepedia: {n} exercises with their steps, muscles and 3D movements',
    datasetText: '{n} exercises and tests in English and French, {seen} of them in 3D: names, steps, muscles, equipment, level, breathing, common mistakes, easier and harder versions. One JSON file, a CSV table, a SQLite database, or one JSON address for each exercise, without a key. The muscle roles are estimates made from the movement, and the field review.status says which pages a professional has read.',
    lost: 'This page does not exist', lostText: 'It may have changed its name, or the address has a mistake.', search: 'Search for an exercise', home: 'Go to the first page',
  },
  {
    contact: 'Pour écrire à la personne responsable du site et de vos données : {x}.', noContact: 'L\'adresse de la personne responsable du site et de vos données sera publiée ici avant l\'ouverture du site. D\'ici là, utilisez la page des avis.',
    anonymous: 'Movepedia est publié par une personne qui n\'en tire aucun revenu. Comme la loi le permet, elle reste anonyme ici : notre hébergeur connaît son nom.',
    repository: 'Tout le projet est public :', noRepository: 'Le dépôt public ouvre en même temps que le site. D\'ici là, passez par la page des avis.',
    donations: 'Si vous voulez partager les frais, vous pouvez donner ici : {x}. Les comptes sont publics. Un don ne donne droit à rien : ni badge, ni fonction en plus, ni influence sur le contenu des fiches.', noDonations: 'Movepedia ne reçoit pas d\'argent. Une heure de relecture vaut mieux.',
    font: 'les lettres du site', packages: 'Programmes utilisés dans le site', packagesText: 'Ces programmes libres tournent dans votre navigateur ou sur notre serveur.', all: 'Liste complète avec le texte des licences',
    quiet: 'Sur ce navigateur, ne pas compter mes visites et ne pas envoyer les erreurs.',
    dataset: 'Movepedia : {n} exercices avec leurs étapes, leurs muscles et leurs mouvements en 3D',
    datasetText: '{n} exercices et tests en français et en anglais, dont {seen} en 3D : noms, étapes, muscles, matériel, niveau, respiration, erreurs fréquentes, versions plus faciles et plus difficiles. Un fichier JSON, un tableau CSV, une base SQLite, ou une adresse JSON pour chaque exercice, sans clé. Le rôle des muscles est estimé d\'après le mouvement, et le champ review.status dit quelles fiches un professionnel a relues.',
    lost: 'Cette page n\'existe pas', lostText: 'Elle a peut-être changé de nom, ou l\'adresse contient une erreur.', search: 'Chercher un exercice', home: 'Aller à l\'accueil',
  },
  process.env.WORDS_texts,
)
