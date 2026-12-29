import { both } from './ui'

export const favorites = both(
  {
    title: 'Favourites and collections', lead: 'The exercises that you want to find again. Everything stays on this device, unless you open an account.', favorites: 'Favourites', none: 'No favourite yet. On the page of an exercise, press the heart.',
    collections: 'Collections', collectionsText: 'Lists that you name yourself: “back at the office”, “to try with the club”.', noCollections: 'No collection yet.', name: 'Name of the collection', create: 'Create', add: 'Add an exercise', find: 'Name of the exercise', remove: 'Remove {x}', delete: 'Delete this collection', sure: 'Delete “{x}”?', yes: 'Yes, delete', cancel: 'Cancel', rename: 'Rename', empty: 'This collection is empty.', count: { one: '{n} exercise', other: '{n} exercises' }, print: 'Print', toCollection: 'Add to a collection', added: 'Added to {x}', newOne: 'New collection', program: 'Make a programme with it', failed: 'Your favourites could not be read. This window may forbid keeping data.',
  },
  {
    title: 'Favoris et collections', lead: 'Les exercices que vous voulez retrouver. Tout reste sur cet appareil, sauf si vous ouvrez un compte.', favorites: 'Favoris', none: 'Pas encore de favori. Sur la fiche d\'un exercice, appuyez sur le cœur.',
    collections: 'Collections', collectionsText: 'Des listes que vous nommez vous-même : « dos au bureau », « à essayer avec le club ».', noCollections: 'Pas encore de collection.', name: 'Nom de la collection', create: 'Créer', add: 'Ajouter un exercice', find: 'Nom de l\'exercice', remove: 'Retirer {x}', delete: 'Supprimer cette collection', sure: 'Supprimer « {x} » ?', yes: 'Oui, supprimer', cancel: 'Annuler', rename: 'Renommer', empty: 'Cette collection est vide.', count: { one: '{n} exercice', other: '{n} exercices' }, print: 'Imprimer', toCollection: 'Ajouter à une collection', added: 'Ajouté à {x}', newOne: 'Nouvelle collection', program: 'En faire un programme', failed: 'Vos favoris n\'ont pas pu être lus. Cette fenêtre interdit peut-être de garder des données.',
  },
  process.env.WORDS_favorites,
)
