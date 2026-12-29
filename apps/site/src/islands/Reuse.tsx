import type { Language } from '@movepedia/data'
import { useState } from 'preact/hooks'
import { Copy } from '@/components/Copy'
import { Ready } from '@/components/Ready'
import { reuse } from '@/i18n/reuse'
import { base } from '@/lib/client'

const TABS = ['web', 'frame', 'video', 'ios', 'android', 'data'] as const

/** Code to show this exercise elsewhere. Every address in it is real. */
export default function Reuse({ language, slug, name, site }: { language: Language; slug: string; name: string; site: string }) {
  const t = reuse[language]
  const [tab, setTab] = useState<(typeof TABS)[number]>('web')
  const home = site.replace(/\/$/, '') + base
  const frame = `${home}/embed/?name=${slug}&lang=${language}`
  const file = slug.replaceAll('-', '_')
  const code: Record<(typeof TABS)[number], string> = {
    web: `<script type="module" src="${home}/player/v1/movepedia.js"></script>\n\n<movepedia-exercise name="${slug}" lang="${language}"></movepedia-exercise>`,
    frame: `<iframe\n  src="${frame.replaceAll('&', '&amp;')}"\n  title="${name.replaceAll('"', '&quot;')}"\n  width="480" height="480" style="border: 0" loading="lazy"></iframe>`,
    video: `<video autoplay loop muted playsinline width="480" height="480" poster="${slug}.png">\n  <source src="${slug}-1080.mp4" type="video/mp4">\n</video>\n\n<img src="${slug}-transparent.apng" alt="${name.replaceAll('"', '&quot;')}" width="480" height="480" loading="lazy">`,
    ios: `import SwiftUI\nimport WebKit\n\nstruct MovepediaView: UIViewRepresentable {\n    let name: String\n\n    func makeUIView(context: Context) -> WKWebView {\n        let view = WKWebView()\n        view.isOpaque = false\n        view.scrollView.isScrollEnabled = false\n        return view\n    }\n\n    func updateUIView(_ view: WKWebView, context: Context) {\n        let page = "${home}/embed/?lang=${language}&name=\\(name)"\n        guard let url = URL(string: page), view.url != url else { return }\n        view.load(URLRequest(url: url))\n    }\n}\n\n// MovepediaView(name: "${slug}").aspectRatio(1, contentMode: .fit)`,
    android: `// implementation("androidx.media3:media3-exoplayer")\n// implementation("androidx.media3:media3-ui-compose")\n\n@Composable\nfun Exercise(modifier: Modifier = Modifier) {\n    val context = LocalContext.current\n    val player = remember {\n        ExoPlayer.Builder(context).build().apply {\n            setMediaItem(MediaItem.fromUri("android.resource://\${context.packageName}/\${R.raw.${/^\d/.test(file) ? 'm_' : ''}${file}_1080}"))\n            repeatMode = Player.REPEAT_MODE_ONE\n            volume = 0f\n            playWhenReady = true\n            prepare()\n        }\n    }\n    DisposableEffect(Unit) { onDispose { player.release() } }\n    ContentFrame(player = player, modifier = modifier.aspectRatio(1f))\n}`,
    data: `const answer = await fetch('${home}/data/v1/exercises/${slug}.json')\nconst { exercise } = await answer.json()\n\nconsole.log(exercise.name.${language}, exercise.steps.${language})`,
  }
  const move = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length]
    setTab(next)
    document.getElementById(`tab-${next}`)?.focus()
  }
  return (
    <div class="reuse">
      <Ready><div role="tablist" aria-label={t.title} onKeyDown={move}>{TABS.map((k) => <button type="button" role="tab" id={`tab-${k}`} aria-controls="reuse-code" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>{t.tabs[k]}</button>)}</div></Ready>
      <div role="tabpanel" id="reuse-code" aria-labelledby={`tab-${tab}`}>
        <p>{t.about[tab]}</p>
        <pre tabIndex={0}><code>{code[tab]}</code></pre>
        <Ready><Copy text={code[tab]} label={t.code} done={t.copied} /></Ready>
      </div>
    </div>
  )
}
