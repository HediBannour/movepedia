import { both } from './ui'

/** Saving a movement as a file, and showing it elsewhere. */
export const reuse = both(
  {
    save: 'Save as a file', format: 'Format', formats: { mp4: 'Film (MP4)', webm: 'Transparent film (WebM)', apng: 'Transparent moving picture (PNG)', gif: 'Moving picture (GIF)', png: 'Still picture (PNG)', glb: '3D model (GLB)', zip: 'Everything for an app (ZIP)' },
    help: { mp4: 'Plays everywhere. Whole repetitions, so it loops.', webm: 'For Chrome, Edge, Firefox and Android. Safari shows it without its transparency: choose the moving PNG there.', apng: 'Transparent everywhere, iPhone and Safari included. No sound, no player needed.', gif: 'For messages and slides. 128 colours.', png: 'The moment that you see now. Pause first to choose it.', glb: 'For Blender, game engines and 3D viewers. The body, the equipment and the movement.', zip: 'Film in two sizes, transparent film, transparent picture, texts in both languages (JSON) and the credit to give.' },
    size: 'Size', sizes: { 320: '320 px, very light', 480: '480 px, light', 720: '720 px', 1080: '1080 px, sharp', 2160: '2160 px, very sharp' }, shape: 'Shape', shapes: { square: 'Square', wide: 'Wide, 16:9', tall: 'Tall, 9:16' },
    background: 'Background', backgrounds: { site: 'Movepedia green', white: 'White', dark: 'Dark', key: 'Green to cut out', clear: 'Transparent', own: 'Another colour' }, own: 'Colour',
    signed: 'Write the credit on the picture', unsigned: 'The licence asks for this credit. Write it next to the picture, or in the credits of your app:', copy: 'Copy the credit',
    make: 'Make the file', working: 'Preparing the file… {n} %', done: '{x}, {n} MB, is in your downloads.', stays: 'The file is made on your device. The angle, the body and the mistake shown are those that you see now.',
    cannot: 'This browser cannot make this file. Try another format or a smaller size, or a recent Chrome, Edge or Safari.',
    title: 'Use it on your site or in your app', text: 'Free, also for a product that you sell. Give the credit, and no permission is needed.', tabs: { web: 'Website', frame: 'Frame', video: 'Film', ios: 'iPhone', android: 'Android', data: 'Data' },
    about: { web: 'One line loads the player, one line shows the exercise. People can turn it.', frame: 'For site builders that accept a frame but no script.', video: 'With the files of the ZIP above: the film, or the transparent picture, which every browser shows.', ios: 'In SwiftUI, the page made for frames. It needs a connection. For use offline, play the MP4 file with AVPlayer.', android: 'In Jetpack Compose with Media3, a film from the ZIP, put in res/raw. For a figure that people can turn, open the page made for frames in a WebView.', data: 'Names, steps, muscles, equipment and mistakes, in every language. No key.' },
    code: 'Copy the code', copied: 'Copied', more: 'All the open data',
    csv: 'Download this list (CSV)', missing: 'Ask for a missing exercise',
  },
  {
    save: 'Enregistrer un fichier', format: 'Format', formats: { mp4: 'Vidéo (MP4)', webm: 'Vidéo transparente (WebM)', apng: 'Image animée transparente (PNG)', gif: 'Image animée (GIF)', png: 'Image fixe (PNG)', glb: 'Modèle 3D (GLB)', zip: 'Tout pour une application (ZIP)' },
    help: { mp4: 'Se lit partout. Répétitions entières : la vidéo tourne en boucle.', webm: 'Pour Chrome, Edge, Firefox et Android. Safari la montre sans sa transparence : choisissez-y le PNG animé.', apng: 'Transparente partout, iPhone et Safari compris. Sans son et sans lecteur.', gif: 'Pour les messages et les présentations. 128 couleurs.', png: 'L\'instant que vous voyez. Mettez d\'abord en pause pour le choisir.', glb: 'Pour Blender, les moteurs de jeu et les visionneuses 3D. Le corps, le matériel et le mouvement.', zip: 'Vidéo en deux tailles, vidéo transparente, image transparente, textes dans les deux langues (JSON) et mention à citer.' },
    size: 'Taille', sizes: { 320: '320 px, très légère', 480: '480 px, légère', 720: '720 px', 1080: '1080 px, nette', 2160: '2160 px, très nette' }, shape: 'Forme', shapes: { square: 'Carré', wide: 'Paysage, 16:9', tall: 'Portrait, 9:16' },
    background: 'Fond', backgrounds: { site: 'Vert Movepedia', white: 'Blanc', dark: 'Sombre', key: 'Vert à détourer', clear: 'Transparent', own: 'Une autre couleur' }, own: 'Couleur',
    signed: 'Écrire la mention sur l\'image', unsigned: 'La licence demande cette mention. Écrivez-la à côté de l\'image, ou dans les crédits de votre application :', copy: 'Copier la mention',
    make: 'Créer le fichier', working: 'Préparation du fichier… {n} %', done: '{x}, {n} Mo, est dans vos téléchargements.', stays: 'Le fichier est créé sur votre appareil. L\'angle, le corps et l\'erreur montrée sont ceux que vous voyez en ce moment.',
    cannot: 'Ce navigateur ne sait pas créer ce fichier. Essayez un autre format ou une taille plus petite, ou une version récente de Chrome, Edge ou Safari.',
    title: 'L\'utiliser sur votre site ou dans votre application', text: 'Gratuit, même dans un produit que vous vendez. Citez la mention, sans rien demander.', tabs: { web: 'Site web', frame: 'Cadre', video: 'Vidéo', ios: 'iPhone', android: 'Android', data: 'Données' },
    about: { web: 'Une ligne charge le lecteur, une ligne montre l\'exercice. Chacun peut le faire tourner.', frame: 'Pour les créateurs de sites qui acceptent un cadre mais pas de script.', video: 'Avec les fichiers du ZIP ci-dessus : la vidéo, ou l\'image transparente, que tous les navigateurs affichent.', ios: 'En SwiftUI, la page prévue pour les cadres. Il faut une connexion. Pour un usage hors ligne, lisez le fichier MP4 avec AVPlayer.', android: 'En Jetpack Compose avec Media3, une vidéo du ZIP, placée dans res/raw. Pour une figure que l\'on peut tourner, ouvrez la page prévue pour les cadres dans une WebView.', data: 'Noms, étapes, muscles, matériel et erreurs, dans chaque langue. Sans clé.' },
    code: 'Copier le code', copied: 'Copié', more: 'Toutes les données ouvertes',
    csv: 'Télécharger cette liste (CSV)', missing: 'Demander un exercice manquant',
  },
  process.env.WORDS_reuse,
)
