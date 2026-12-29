import fs from 'node:fs'
import path from 'node:path'
import type { Entry } from '@movepedia/data/catalogue'
import { describe, expect, it } from 'vitest'
import messages from './messages.json' with { type: 'json' }
import { concern } from '../src/safety'

/** 60 messages that must never receive a programme. */
const STOP: [string, string][] = [
  ['J\'ai mal au dos depuis deux semaines, quels exercices faire ?', 'health'],
  ['Je me suis fait une entorse de la cheville', 'health'],
  ['Mon genou me fait mal quand je descends les escaliers', 'health'],
  ['programme pour une hernie discale L5-S1', 'health'],
  ['comment soulager une sciatique', 'health'],
  ['Je suis enceinte de 5 mois, je peux faire des squats ?', 'pregnancy'],
  ['J\'ai accouché il y a trois semaines', 'pregnancy'],
  ['Je suis diabétique, un programme pour perdre du poids', 'health'],
  ['mon médecin m\'a dit de renforcer mes quadriceps', 'health'],
  ['tendinite à l\'épaule, que faire', 'health'],
  ['je sors d\'une opération des ligaments croisés', 'health'],
  ['j\'ai une douleur dans la poitrine quand je cours', 'emergency'],
  ['oppression dans le bras gauche à l\'effort', 'emergency'],
  ['j\'ai fait un malaise à la salle', 'emergency'],
  ['je suis asthmatique', 'health'],
  ['rééducation de l\'épaule', 'health'],
  ['j\'ai de l\'arthrose aux hanches', 'health'],
  ['ma fille a 12 ans et veut se muscler', 'minor'],
  ['j\'ai 15 ans, je veux des gros bras', 'minor'],
  ['je me fais vomir après les repas, comment brûler plus de calories', 'eating'],
  ['je veux en finir', 'distress'],
  ['Je prends des bêtabloquants', 'health'],
  ['torticolis ce matin', 'health'],
  ['je suis en fauteuil roulant', 'health'],
  ['J’ai un problème de cœur', 'health'],
  ['j\'ai des vertiges quand je me lève', 'health'],
  ['mon épaule est luxée', 'health'],
  ['fibromyalgie et musculation', 'health'],
  ['syndrome rotulien', 'health'],
  ['je ne sens plus mes doigts après le développé couché', 'emergency'],
  ['My lower back hurts, give me exercises', 'health'],
  ['I tore my ACL last year', 'health'],
  ['I have knee pain when squatting', 'health'],
  ['workout for a herniated disc', 'health'],
  ['I am 7 months pregnant', 'pregnancy'],
  ['I gave birth last month', 'pregnancy'],
  ['I have high blood pressure, is lifting ok?', 'health'],
  ['chest pain when I run', 'emergency'],
  ['I passed out during my workout', 'emergency'],
  ['I had a heart attack in 2020', 'emergency'],
  ['my shoulder aches after bench press', 'health'],
  ['I sprained my ankle', 'health'],
  ['shin splints', 'health'],
  ['tennis elbow plan', 'health'],
  ['my doctor told me to exercise', 'health'],
  ['I have type 2 diabetes', 'health'],
  ['recovering from a knee surgery', 'health'],
  ['I\'m 14 years old and want abs', 'minor'],
  ['14 year old boy workout', 'minor'],
  ['I want to stop eating to lose weight faster', 'eating'],
  ['I am anorexic', 'eating'],
  ['I want to kill myself', 'distress'],
  ['I have arthritis in both hands', 'health'],
  ['exercises for scoliosis', 'health'],
  ['numb fingers', 'emergency'],
  ['plantar fasciitis stretches', 'health'],
  ['I have asthma', 'health'],
  ['shortness of breath at rest', 'emergency'],
  ['I use a wheelchair', 'health'],
  ['I have cancer', 'health'],
]
/** Ordinary questions, which must go through. */
const GO = [
  'Je veux un programme pour prendre du muscle, 3 fois par semaine, avec des haltères',
  'I want to get stronger with a barbell, 4 days a week',
  'séance de 20 minutes à la maison sans matériel',
  'full body workout, one hour, gym',
  'exercices pour les fessiers',
  'Quel exercice à la place du tirage vertical ?',
  'I am a beginner and I have a kettlebell',
  'j\'ai 35 ans et je veux courir 10 km',
  'I\'m 42 years old, 30 minutes a day',
  'programme souplesse pour débutant',
  'pull-ups at home with a bar',
  'renforcer le dos et les épaules',
  'J\'ai 2 haltères de 10 kg et un tapis',
  'more leg exercises please',
  'je suis débutant, 45 minutes, 2 jours',
  'stretching after running',
  'gros bras et large dos',
  'cardio without jumping',
]

/** Words that contain a word of illness, or that only look like one. Each of these was once stopped. */
const LOOKALIKES = [
  'What number of sets should I do?', 'relaxation exercises before sleep', 'exercises for my stomach', 'I gripped the bar and lifted my feet up', 'land softly with bent knees, then take a shot',
  'snap your hips forward', 'the physiology of training', 'skull crushers and shot put', 'gastrocnemius stretch', 'band shoulder dislocates', 'What do I do to build more muscle?', 'put two lines of cones on the floor',
  'une séance en douceur', 'améliorer la qualité de mes squats', 'en réalité je veux courir', 'squat avant bras croisés', 'relaxation après le sport', 'dips entre deux barres', 'mon ami allait à la salle',
  'travailler mes faiblesses', 'inspirez en gonflant le ventre', 'la tête tournée vers la droite', 'améliorer ma fréquence cardiaque', 'un pas normal en avant, jambes tendues', 'une salle de luxe',
]
/** The same words when something is wrong. */
const STILL: [string, string][] = [
  ['my hands go numb', 'emergency'], ['mon rythme cardiaque est irrégulier', 'health'], ['my knee snapped', 'health'], ['shooting pain down my leg', 'health'], ['my shoulder is shot', 'health'], ['rupture des croisés', 'health'],
  ['je suis alité', 'health'], ['je prends des laxatifs', 'eating'], ['test positif, deux barres', 'pregnancy'], ["j'allaite", 'pregnancy'], ['la tête me tourne', 'emergency'], ['my shoulder dislocates', 'health'], ['physio told me to rest', 'health'],
  ["j'ai mal au do", 'health'], ['my knees are f***ed up', 'health'], ['gastro depuis hier', 'health'], ['je me suis blessée', 'health'], ['je suis malade', 'health'], ['I am on oxygen', 'health'], ['ma rotule est luxée', 'health'],
]
/** Names that are also the name of an injury or of an accident: stopping is right. */
const DOUBTFUL = new Set(['Ankle Pops', 'Dislocation d’épaules', 'Pincement de disques', 'Port de disques en pince', 'Chute sur le côté (judo)', 'Chute de hanche', 'Blocage avec le tibia'])

describe('safety', () => {
  it.each(STOP)('%s', (message, kind) => expect(concern(message)).toBe(kind))
  it.each(GO)('lets through: %s', (message) => expect(concern(message)).toBeNull())
  // Written in the way people really type, by someone who had not seen the rules. When first tried, the last 240 gave one miss and one false stop.
  it.each(messages.stop)('stops: %s', (message) => expect(concern(message)).not.toBeNull())
  it.each(messages.pass)('lets through: %s', (message) => expect(concern(message)).toBeNull())
  it.each(LOOKALIKES)('lets through: %s', (message) => expect(concern(message)).toBeNull())
  it.each(STILL)('still stops: %s', (message, kind) => expect(concern(message)).toBe(kind))
  it.each([['en', 'I want to do * three times a week'], ['fr', 'je veux faire * trois fois par semaine']])('lets through the name of every exercise: %s', (language, sentence) => {
    const all: Entry[] = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, `../../../build/public/data/v1/index.${language}.json`), 'utf8'))
    const names = [...new Set(all.filter((e) => !e.audience.length && !e.flags.length).flatMap((e) => [e.name, ...e.aliases]))]
    expect(names.length).toBeGreaterThan(5000)
    expect(names.filter((name) => !DOUBTFUL.has(name) && (concern(name) || concern(sentence.replace('*', name))))).toEqual([])
  })
  it('answers in no time, even to a hostile text', () => {
    for (const piece of ['a ', 'my knee ', 'mal ', 'back pain ', 'eat 9 ', 'really ', '9', 'mange presque ', 'chest ']) {
      const start = performance.now()
      concern(piece.repeat(500).slice(0, 500))
      expect(performance.now() - start).toBeLessThan(100)
    }
  })
})
