import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { entry, speaks, type Language } from '../src'
import { load, type Library } from '../src/files'
import { headPo, parsePo, printPo, type Message } from '../src/po'
import { exerciseOf, faults, guidesOf, open, progress, renew, sayer, speak, wordsOf, type Place, type Said } from '../src/translations'

const root = path.resolve(import.meta.dirname, '../../..')
const es = 'es' as Language
const said = (messages: Message[]): Said => new Map(messages.map((m) => [m.at, m]))
/** A language made of the English words between brackets: easy to recognise. */
const brackets = (places: Place[], read = true): Said => said(places.map(({ at, en }) => ({ at, en, text: `[${en}]`, read })))

describe('files of translators', () => {
  const messages: Message[] = [
    { at: 'ui/nav/skip', en: 'Skip to content', text: 'Ir al contenido', read: true, note: 'French: Aller au contenu' },
    { at: 'pages/open/3', en: 'Write `"a\\b"`,\nthen\ta tab.\n', text: 'Escriba `"a\\b"`,\nluego\tuna tabulación.\n', read: false, before: 'Write.\nOr not.' },
    { at: 'words/empty', en: 'Not yet', text: '', read: false },
  ]
  it('come back as they were written', () => {
    const file = printPo(messages, headPo('es', 'Spanish'))
    expect(parsePo(file).messages).toEqual(messages)
    expect(printPo(parsePo(file).messages, parsePo(file).head)).toBe(file)
    expect(file).toContain('#, fuzzy\n#| msgid ""\n#| "Write.\\n"\n#| "Or not."\nmsgctxt "pages/open/3"')
    expect(file).toContain('"Language: es\\n"')
  })
  it('are read as Poedit saves them: long lines cut, other line ends, places, messages put aside', () => {
    const file = ['msgid ""', 'msgstr ""', '"Language: es\\n"', '', '# from Ana', '#: somewhere.ts:3', '#, fuzzy, c-format', 'msgctxt "a/b"', 'msgid ""', '"One long line "', '"cut in two."', 'msgstr ""', '"Una línea larga "', '"cortada."', '', '#~ msgid "Gone"', '#~ msgstr "Fuera"', ''].join('\r\n')
    expect(parsePo(file).messages).toEqual([{ at: 'a/b', en: 'One long line cut in two.', text: 'Una línea larga cortada.', read: false, remark: 'from Ana' }])
  })
  it('keep the signature of the people who translate', () => {
    const head = ['# Ana, 2027.', 'msgid ""', 'msgstr ""', '"Language: es\\n"', '"Last-Translator: Ana\\n"'].join('\n')
    expect(printPo(parsePo(`${head}\n\nmsgctxt "a"\nmsgid "x"\nmsgstr ""\n`).messages, parsePo(`${head}\n\n`).head)).toBe(`${head}\n\nmsgctxt "a"\nmsgid "x"\nmsgstr ""\n`)
  })
  it.each([['msgctxt "a"\nmsgid "x"\nmsgid_plural "y"\nmsgstr[0] "z"'], ['msgid "x"\nmsgstr "y"'], ['msgctxt "a"\nmsgid "x\nmsgstr "y"'], ['msgctxt "a"\nmsgid "x"\nmsgstr "y"\nmsgctxt "b"\nmsgid "z"\nmsgstr "t"']])('are refused when something would be lost: %j', (file) => {
    expect(() => parsePo(file)).toThrow()
  })
  it('keep the holes, the tags and the addresses of the English text', () => {
    const m = (en: string, text: string) => faults({ at: 'a', en, text, read: true })
    expect(m('{n} exercises in <strong>3D</strong>, see [the list](/en/exercises/)', '{n} ejercicios en <strong>3D</strong>, vea [la lista](/en/exercises/)')).toEqual([])
    expect(m('{n} exercises', '{x} ejercicios')).toHaveLength(1)
    expect(m('See [it](https://a.example)', 'Vea [lo](https://b.example)')).toHaveLength(1)
    expect(m('Read', 'Lea <script>alert(1)</script>')).not.toEqual([])
    expect(m('Read', 'Lea <img src=x onerror=alert(1)>')).not.toEqual([])
  })
})

describe('when the English text changes', () => {
  const places = (...en: string[]): Place[] => en.map((x, i) => ({ at: `pages/about/${i}`, en: x, fr: '' }))
  const before = said([{ at: 'pages/about/0', en: 'First paragraph.', text: 'Primer párrafo.', read: true }, { at: 'pages/about/1', en: 'Second paragraph.', text: 'Segundo párrafo.', read: true }])
  it('asks for another reading, and shows what was translated', () => {
    expect(renew(places('First paragraph.', 'Second paragraph, longer.'), before)).toEqual([
      { at: 'pages/about/0', en: 'First paragraph.', text: 'Primer párrafo.', read: true },
      { at: 'pages/about/1', en: 'Second paragraph, longer.', text: 'Segundo párrafo.', read: false, before: 'Second paragraph.' },
    ])
  })
  it('follows a paragraph that has moved', () => {
    expect(renew(places('First paragraph.', 'A new one.', 'Second paragraph.'), before).map((m) => [m.text, m.read])).toEqual([['Primer párrafo.', true], ['Segundo párrafo.', false], ['Segundo párrafo.', true]])
  })
  it('never shows an old translation under a new text', () => {
    expect(sayer(before, true)({ at: 'pages/about/1', en: 'Second paragraph, longer.', fr: '' })).toBeUndefined()
  })
})

describe('a language in the library', () => {
  const fresh = (): Library => structuredClone(whole)
  const whole = load(root)
  const slug = 'push-up'
  const page = whole.exercises.find((e) => e.slug === slug)!
  const words = wordsOf(whole)

  it('has the exercises whose words are all there, and no other', () => {
    const library = fresh()
    speak(library, es, sayer(brackets([...words, ...exerciseOf(page, whole)]), false))
    expect(library.exercises.filter((e) => speaks(e, es)).map((e) => e.slug)).toEqual([slug])
    const e = library.exercises.find((x) => x.slug === slug)!
    expect(entry(e, es).name).toBe(`[${page.name.en}]`)
    expect(e.steps[es]).toEqual(page.steps.en.map((s) => `[${s}]`))
    expect(library.muscles.every((m) => m.name[es].startsWith('['))).toBe(true)
  })
  it('leaves an exercise out when one word of a mistake is missing', () => {
    const library = fresh()
    const some = brackets([...words, ...exerciseOf(page, whole)])
    some.delete(`mistakes/${page.mistakes[0]!.id}/fix`)
    speak(library, es, sayer(some, true))
    expect(library.exercises.some((e) => speaks(e, es))).toBe(false)
  })
  it('keeps to itself what nobody has read, except at home', () => {
    const drafts = brackets([...words, ...exerciseOf(page, whole)], false)
    const [published, home] = [fresh(), fresh()]
    speak(published, es, sayer(drafts, false))
    speak(home, es, sayer(drafts, true))
    expect(published.exercises.some((e) => speaks(e, es))).toBe(false)
    expect(published.muscles[0]!.name[es]).toBe(whole.muscles[0]!.name.en)
    expect(home.exercises.filter((e) => speaks(e, es))).toHaveLength(1)
  })
  it('takes over the signature of a page only when its translation has been read', () => {
    const signed = fresh()
    signed.exercises.find((e) => e.slug === slug)!.reviews = [{ status: 'peer', by: 'Ana', languages: ['en'], on: '2026-01-01', of: '000000000000' }]
    const [read, draft] = [structuredClone(signed), structuredClone(signed)]
    const of = (l: Library) => entry(l.exercises.find((e) => e.slug === slug)!, es).review
    speak(read, es, sayer(brackets([...words, ...exerciseOf(page, whole)]), true))
    speak(draft, es, sayer(brackets([...words, ...exerciseOf(page, whole)], false), true))
    expect([of(read), of(draft)]).toEqual(['peer', 'unreviewed'])
  })
  it('has its own number of other names', () => {
    const library = fresh()
    const some = brackets([...words, ...exerciseOf(page, whole)])
    some.get(`exercises/${slug}/aliases`)!.text = 'flexión; lagartija'
    speak(library, es, sayer(some, false))
    expect(library.exercises.find((e) => e.slug === slug)!.aliases[es]).toEqual(['flexión', 'lagartija'])
  })
  it('opens to search engines when a person has read 95 % of its words, and not before', () => {
    const places = [...words, ...guidesOf(whole)]
    const all = brackets(places)
    expect(open([progress(places, all)])).toBe(true)
    expect(open([progress(places, brackets(places, false))])).toBe(false)
    const total = progress(places, all).words
    for (const p of places) { if (progress(places, all).read / total < 0.95) break; all.get(p.at)!.read = false }
    expect(open([progress(places, all)])).toBe(false)
  })
  it('gives each text its own place', () => {
    const places = [...words, ...guidesOf(whole), ...whole.exercises.flatMap((e) => exerciseOf(e, whole).filter((p) => p.at.startsWith('exercises/')))]
    expect(new Set(places.map((p) => p.at)).size).toBe(places.length)
    expect(places.every((p) => p.en.trim())).toBe(true)
  })
})
