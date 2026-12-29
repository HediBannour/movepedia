// /embed/?name=barbell-squat&lang=fr: the element that other sites use, alone in a page, for frames and for applications.
const asked = new URLSearchParams(location.search)
const element = document.createElement('movepedia-exercise')
for (const key of ['name', 'lang', 'body', 'view', 'mistake', 'background', 'paused']) if (asked.has(key)) element.setAttribute(key, asked.get(key))
if (asked.has('lang')) document.documentElement.lang = asked.get('lang') === 'fr' ? 'fr' : 'en'
document.body.append(element)
