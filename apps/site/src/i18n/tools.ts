import { both } from './ui'

export const tools = both(
  {
    title: 'Tools',
    lead: 'Small helpers that work on your device, also offline. Nothing that you type is sent.',
    timer: {
      title: 'Timer', text: 'Intervals, circuits and a stopwatch, with sounds.', lead: 'Choose a pattern or set your own. The time follows the clock of the device: it stays right even when the screen sleeps.',
      preset: 'Pattern', tabata: 'Short and hard: 20 s on, 10 s off, 8 times', even: 'Even: 30 s on, 30 s off, 10 times', circuit: 'Circuit: 3 rounds of 6 stations', minute: 'Every minute, for 10 minutes', own: 'My own', watch: 'Stopwatch',
      ready: 'Get ready (seconds)', work: 'Effort (seconds)', rest: 'Rest (seconds)', rounds: 'Repeats', blocks: 'Rounds', pause: 'Pause between rounds (seconds)', whole: 'Whole length: {t}',
      start: 'Start', hold: 'Pause', go: 'Continue', stop: 'Stop', again: 'Once more', kinds: { ready: 'Get ready', work: 'Effort', rest: 'Rest', pause: 'Pause' }, done: 'Finished', round: '{n} of {m}', block: 'round {n} of {m}', next: 'Next: {x}', sound: 'Sounds', lap: 'Lap', laps: 'Laps', screen: 'The screen stays on while the timer runs.',
    },
    strength: {
      title: 'Loads', text: 'Estimate your heaviest repetition, find a load, load the bar.', lead: 'From a set that you have already done, find out what you could lift once, and what to put on the bar.',
      unit: 'Unit', weight: 'Load', reps: 'Repetitions done', max: 'Estimated heaviest repetition', between: 'between {a} and {b} {u}', refuse: 'Beyond {n} repetitions the estimate is no longer worth anything. Take a heavier set of {n} repetitions or fewer.', type: 'Enter a load and a number of repetitions.',
      table: 'Loads for other sets', times: 'Repetitions', load: 'Load', share: 'Share of the heaviest',
      how: 'Epley (load × (1 + repetitions ÷ 30)) and Brzycki (load × 36 ÷ (37 − repetitions)) give the two ends. Two people who do the same set can differ clearly: treat it as a starting point, and never test your heaviest load alone.',
      plates: 'Load the bar', target: 'Weight wanted', bar: 'Weight of the bar', own: 'Plates that I have (pairs)', side: 'On each side', none: 'nothing: the bar alone', total: 'Total: {t} {u}', missing: 'With these plates the closest weight is {t} {u}. {m} {u} are missing.', low: 'The bar alone is heavier than that.', use: 'Load the bar with it',
    },
    energy: {
      title: 'Energy needs', text: 'What your body uses in a day, with its margin of error.', lead: 'An estimate for healthy adults. It says nothing about your health, your worth or the weight that you should have.',
      gate: 'How old are you?', gateText: 'This tool is for adults only.', next: 'Continue', young: 'This tool is not for you: bodies that are still growing need more than these formulas say. If food or your weight worries you, talk to someone you trust: a parent, a school nurse, a doctor.',
      sex: 'Formula', male: 'for men', female: 'for women', age: 'Age', weight: 'Weight (kg)', height: 'Height (cm)', activity: 'Your days', low: 'Mostly seated, little sport', active: 'On your feet, or sport most days', very: 'Physical work, or hard training every day',
      rest: 'At rest', restText: 'What the body uses lying still, all day long: give or take 10 % for most people, more for some.', day: 'In a day', dayText: 'With your activity.', less: 'A little less', lessText: 'A tenth below your needs, never under what your body uses at rest.', more: 'A little more', moreText: 'A tenth above your needs.', thin: 'For your height, your weight is already low. This tool does not suggest eating less.', kcal: 'kcal', bad: 'Check the numbers: something does not fit an adult.',
      how: 'Formula of Mifflin and St Jeor (1990), built on 498 healthy people aged 19 to 78. A review of studies found it the most reliable of the four common formulas, with errors that remain noteworthy for a given person. Activity: ranges of the FAO, WHO and UNU report (2001).',
      help: 'Pregnancy, illness, medicines, or worries about food change everything: ask a doctor or a dietitian. If counting makes you anxious, you do not need this number.',
    },
    effort: {
      title: 'Effort zones', text: 'Heart rate, felt effort, and the talk test.', lead: 'Three ways to know how hard you are working. The simplest needs no device: try to talk.',
      age: 'Age', resting: 'Heart rate at rest (optional)', restingText: 'Measured in the morning, before getting up. The zones then fit you better.', top: 'Estimated highest rate: {n} beats a minute, give or take about {s}.', zone: 'Zone', rate: 'Beats a minute', felt: 'Felt effort (6 to 20)', talk: 'Talk test',
      light: 'Light', moderate: 'Moderate', vigorous: 'Vigorous', talkLight: 'You can sing.', talkModerate: 'You can talk, not sing.', talkVigorous: 'A few words, then you need to breathe.',
      how: 'Highest rate: 208 − 0.7 × age, from 351 studies (Tanaka, 2001). Zones: American College of Sports Medicine (2011).',
      care: 'Some medicines, beta blockers for example, slow the heart: these numbers are then wrong. Use felt effort, and ask your doctor. Chest pain, faintness or unusual breathlessness: stop at once and call for help.', adult: 'These zones are for adults.', bad: 'Check the numbers.',
    },
    tests: { title: 'Mobility and balance tests', text: 'Simple tests from published protocols, to follow yourself over time.' },
    source: 'Sources',
  },
  {
    title: 'Outils',
    lead: 'De petites aides qui marchent sur votre appareil, même hors ligne. Rien de ce que vous tapez n\'est envoyé.',
    timer: {
      title: 'Minuteur', text: 'Intervalles, circuits et chronomètre, avec des sons.', lead: 'Choisissez un modèle ou réglez le vôtre. Le temps suit l\'horloge de l\'appareil : il reste juste même si l\'écran s\'éteint.',
      preset: 'Modèle', tabata: 'Court et intense : 20 s d\'effort, 10 s de repos, 8 fois', even: 'Régulier : 30 s d\'effort, 30 s de repos, 10 fois', circuit: 'Circuit : 3 tours de 6 ateliers', minute: 'Chaque minute, pendant 10 minutes', own: 'Mes réglages', watch: 'Chronomètre',
      ready: 'Préparation (secondes)', work: 'Effort (secondes)', rest: 'Repos (secondes)', rounds: 'Répétitions', blocks: 'Tours', pause: 'Pause entre les tours (secondes)', whole: 'Durée totale : {t}',
      start: 'Démarrer', hold: 'Pause', go: 'Continuer', stop: 'Arrêter', again: 'Encore une fois', kinds: { ready: 'Préparez-vous', work: 'Effort', rest: 'Repos', pause: 'Pause' }, done: 'Terminé', round: '{n} sur {m}', block: 'tour {n} sur {m}', next: 'Ensuite : {x}', sound: 'Sons', lap: 'Tour', laps: 'Tours', screen: 'L\'écran reste allumé pendant le minuteur.',
    },
    strength: {
      title: 'Charges', text: 'Estimez votre charge maximale, trouvez une charge, chargez la barre.', lead: 'À partir d\'une série déjà faite, estimez ce que vous pourriez soulever une seule fois, et ce qu\'il faut mettre sur la barre.',
      unit: 'Unité', weight: 'Charge', reps: 'Répétitions faites', max: 'Charge maximale estimée', between: 'entre {a} et {b} {u}', refuse: 'Au-delà de {n} répétitions, l\'estimation ne vaut plus rien. Prenez une série plus lourde de {n} répétitions ou moins.', type: 'Entrez une charge et un nombre de répétitions.',
      table: 'Charges pour d\'autres séries', times: 'Répétitions', load: 'Charge', share: 'Part du maximum',
      how: 'Epley (charge × (1 + répétitions ÷ 30)) et Brzycki (charge × 36 ÷ (37 − répétitions)) donnent les deux bornes. Deux personnes qui font la même série peuvent différer nettement : c\'est un point de départ. Ne testez jamais votre charge maximale sans personne à côté de vous.',
      plates: 'Charger la barre', target: 'Poids voulu', bar: 'Poids de la barre', own: 'Disques dont je dispose (paires)', side: 'De chaque côté', none: 'rien : la barre seule', total: 'Total : {t} {u}', missing: 'Avec ces disques, le poids le plus proche est {t} {u}. Il manque {m} {u}.', low: 'La barre seule est déjà plus lourde.', use: 'Charger la barre avec',
    },
    energy: {
      title: 'Besoins en énergie', text: 'Ce que votre corps dépense en un jour, avec sa marge d\'erreur.', lead: 'Une estimation pour des adultes en bonne santé. Elle ne dit rien de votre santé, de votre valeur ni du poids que vous devriez faire.',
      gate: 'Quel âge avez-vous ?', gateText: 'Cet outil est réservé aux adultes.', next: 'Continuer', young: 'Cet outil n\'est pas pour vous : un corps qui grandit encore a besoin de plus que ce que disent ces formules. Si l\'alimentation ou votre poids vous inquiète, parlez-en à quelqu\'un de confiance : un parent, l\'infirmerie de l\'école, un médecin.',
      sex: 'Formule', male: 'pour les hommes', female: 'pour les femmes', age: 'Âge', weight: 'Poids (kg)', height: 'Taille (cm)', activity: 'Vos journées', low: 'Surtout assis, peu de sport', active: 'Debout, ou du sport presque chaque jour', very: 'Travail physique, ou entraînement intense chaque jour',
      rest: 'Au repos', restText: 'Ce que le corps dépense allongé, toute la journée : à 10 % près pour la plupart des gens, davantage pour certains.', day: 'En un jour', dayText: 'Avec votre activité.', less: 'Un peu moins', lessText: 'Un dixième sous vos besoins, jamais en dessous de ce que votre corps dépense au repos.', more: 'Un peu plus', moreText: 'Un dixième au-dessus de vos besoins.', thin: 'Pour votre taille, votre poids est déjà bas. Cet outil ne propose pas de manger moins.', kcal: 'kcal', bad: 'Vérifiez les nombres : quelque chose ne correspond pas à un adulte.',
      how: 'Formule de Mifflin et St Jeor (1990), construite sur 498 personnes en bonne santé de 19 à 78 ans. Une revue d\'études l\'a trouvée la plus fiable des quatre formules courantes, avec des erreurs qui restent notables pour une personne donnée. Activité : fourchettes du rapport FAO, OMS et UNU (2001).',
      help: 'Une grossesse, une maladie, des médicaments ou une inquiétude autour de l\'alimentation changent tout : demandez à un médecin ou à un diététicien. Si compter vous angoisse, vous n\'avez pas besoin de ce nombre.',
    },
    effort: {
      title: 'Zones d\'effort', text: 'Fréquence cardiaque, effort ressenti et test de la parole.', lead: 'Trois façons de savoir à quel point vous forcez. La plus simple ne demande aucun appareil : essayez de parler.',
      age: 'Âge', resting: 'Pouls au repos (facultatif)', restingText: 'Mesuré le matin avant de se lever. Les zones vous correspondent alors mieux.', top: 'Fréquence maximale estimée : {n} battements par minute, à {s} près environ.', zone: 'Zone', rate: 'Battements par minute', felt: 'Effort ressenti (6 à 20)', talk: 'Test de la parole',
      light: 'Léger', moderate: 'Modéré', vigorous: 'Intense', talkLight: 'Vous pouvez chanter.', talkModerate: 'Vous pouvez parler, pas chanter.', talkVigorous: 'Quelques mots, puis il faut respirer.',
      how: 'Fréquence maximale : 208 − 0,7 × âge, d\'après 351 études (Tanaka, 2001). Zones : American College of Sports Medicine (2011).',
      care: 'Certains médicaments, les bêtabloquants par exemple, ralentissent le cœur : ces nombres sont alors faux. Fiez-vous à l\'effort ressenti et demandez à votre médecin. Douleur dans la poitrine, malaise ou essoufflement inhabituel : arrêtez tout de suite et appelez les secours.', adult: 'Ces zones sont faites pour des adultes.', bad: 'Vérifiez les nombres.',
    },
    tests: { title: 'Tests de mobilité et d\'équilibre', text: 'Des tests simples, tirés de protocoles publiés, pour suivre votre évolution.' },
    source: 'Sources',
  },
  process.env.WORDS_tools,
)
