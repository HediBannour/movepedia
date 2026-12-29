import { both } from './ui'

export const offline = both(
  {
    title: 'Without a network', lead: 'Keep Movepedia on this device: all the exercises, their figures in 3D, the guides and the tools then open without a connection.',
    now: 'You are offline.', missing: 'The page that you asked for is not on this device yet. The pages that you have already opened still work.', get: 'Download everything ({n} MB)', getText: 'Better on Wi-Fi. The copy takes about {n} MB on this device, and only in this language.', getting: 'Downloading, {n} %', stop: 'Stop', done: 'Everything is on this device.', old: 'The site has changed since your copy.', update: 'Update ({n} MB)', rest: 'Download the rest ({n} MB)', remove: 'Erase the copy', removed: 'The copy is erased.', failed: 'The download stopped. What has arrived is kept: try again to continue.', full: 'There is not enough space on this device.', unsupported: 'This browser cannot keep the site. Private windows often refuse.',
    keep: 'Your log, programmes and favourites always work offline, with or without this copy.', exercises: 'See the exercises', install: 'To open Movepedia like an app, install it from the page of the log.',
  },
  {
    title: 'Sans réseau', lead: 'Gardez Movepedia sur cet appareil : tous les exercices, leurs figures en 3D, les guides et les outils s\'ouvrent alors sans connexion.',
    now: 'Vous êtes hors ligne.', missing: 'La page demandée n\'est pas encore sur cet appareil. Les pages que vous avez déjà ouvertes marchent toujours.', get: 'Tout télécharger ({n} Mo)', getText: 'De préférence en Wi-Fi. La copie occupe environ {n} Mo sur cet appareil, dans cette langue seulement.', getting: 'Téléchargement, {n} %', stop: 'Arrêter', done: 'Tout est sur cet appareil.', old: 'Le site a changé depuis votre copie.', update: 'Mettre à jour ({n} Mo)', rest: 'Télécharger la suite ({n} Mo)', remove: 'Effacer la copie', removed: 'La copie est effacée.', failed: 'Le téléchargement s\'est arrêté. Ce qui est arrivé est gardé : réessayez pour continuer.', full: 'Il n\'y a pas assez de place sur cet appareil.', unsupported: 'Ce navigateur ne peut pas garder le site. Les fenêtres privées le refusent souvent.',
    keep: 'Votre carnet, vos programmes et vos favoris marchent toujours hors ligne, avec ou sans cette copie.', exercises: 'Voir les exercices', install: 'Pour ouvrir Movepedia comme une application, installez-le depuis la page du carnet.',
  },
  process.env.WORDS_offline,
)
