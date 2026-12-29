import { both } from './ui'

export const texts = both(
  {
    contact: 'To write to the person responsible for the site and for your data: {x}.', noContact: 'The address of the person responsible for the site and for your data will be published here before the site opens. Until then, use the feedback page.',
    anonymous: 'Movepedia is published by a person who earns nothing from it. As French law allows, they stay anonymous here: our host knows their name and address.',
    repository: 'The whole project is public:', noRepository: 'The public repository opens together with the site. Until then, the feedback page is the way in.',
    donations: 'If you want to share the costs, you can give here: {x}. The accounts are public. A gift buys nothing: no badge, no extra function, no say in what the pages tell.', noDonations: 'Movepedia does not take money. An hour of review is worth more.',
    font: 'the letters of the site', packages: 'Programs inside the site', packagesText: 'These free programs run in your browser or on our server.', all: 'Full list with the text of the licences',
    quiet: 'On this browser, do not count my visits and do not send errors.',
    lost: 'This page does not exist', lostText: 'It may have changed its name, or the address has a mistake.', search: 'Search for an exercise', home: 'Go to the first page',
  },
  {
    contact: 'Pour écrire à la personne responsable du site et de vos données : {x}.', noContact: 'L\'adresse de la personne responsable du site et de vos données sera publiée ici avant l\'ouverture du site. D\'ici là, utilisez la page des avis.',
    anonymous: 'Movepedia est publié par une personne qui n\'en tire aucun revenu. Comme la loi le permet, elle reste anonyme ici : notre hébergeur connaît son nom et son adresse.',
    repository: 'Tout le projet est public :', noRepository: 'Le dépôt public ouvre en même temps que le site. D\'ici là, passez par la page des avis.',
    donations: 'Si vous voulez partager les frais, vous pouvez donner ici : {x}. Les comptes sont publics. Un don ne donne droit à rien : ni badge, ni fonction en plus, ni influence sur le contenu des fiches.', noDonations: 'Movepedia ne reçoit pas d\'argent. Une heure de relecture vaut mieux.',
    font: 'les lettres du site', packages: 'Programmes utilisés dans le site', packagesText: 'Ces programmes libres tournent dans votre navigateur ou sur notre serveur.', all: 'Liste complète avec le texte des licences',
    quiet: 'Sur ce navigateur, ne pas compter mes visites et ne pas envoyer les erreurs.',
    lost: 'Cette page n\'existe pas', lostText: 'Elle a peut-être changé de nom, ou l\'adresse contient une erreur.', search: 'Chercher un exercice', home: 'Aller à l\'accueil',
  },
  process.env.WORDS_texts,
)
