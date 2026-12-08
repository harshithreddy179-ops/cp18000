// Build the handbook as one printable HTML file (then print it to PDF with
// scripts/print_pdf.py). Usage:
//   FONT_DIR=/path/to/woff2 node scripts/build_pdf.mjs > /tmp/handbook.html
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { Marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import hljs from 'highlight.js/lib/core'
import cpp from 'highlight.js/lib/languages/cpp'
import python from 'highlight.js/lib/languages/python'
import bash from 'highlight.js/lib/languages/bash'
import plaintext from 'highlight.js/lib/languages/plaintext'

hljs.registerLanguage('cpp', cpp)
hljs.registerLanguage('python', python)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('plaintext', plaintext)

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://cp18000.vercel.app'
const meta = readFileSync(join(root, 'src/book/chapters.ts'), 'utf8')
const chapters = [...meta.matchAll(/\{ id: '([^']+)', n: (\d+), part: '([^']+)', title: '([^']+)', summary: '([^']+)' \}/g)].map(
  (m) => ({ id: m[1], n: +m[2], part: m[3], title: m[4], summary: m[5] }),
)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

function render(id, src) {
  const md = new Marked(
    markedHighlight({
      langPrefix: 'hljs language-',
      highlight(code, lang) {
        return hljs.highlight(code, { language: hljs.getLanguage(lang) ? lang : 'plaintext' }).value
      },
    }),
  )
  md.use({
    gfm: true,
    renderer: {
      heading(tok) {
        const inner = this.parser.parseInline(tok.tokens)
        const slug = tok.text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').slice(0, 64)
        return `<h${tok.depth + 1} id="${id}--${slug}">${inner}</h${tok.depth + 1}>\n`
      },
      link(tok) {
        const text = this.parser.parseInline(tok.tokens)
        let href = tok.href
        const m = /^\/book\/([\w-]+)/.exec(href)
        if (m) href = `#ch-${m[1]}`
        else if (href.startsWith('/')) href = SITE + href
        return `<a href="${esc(href)}">${text}</a>`
      },
    },
  })
  return md.parse(src)
}

const FONT = process.env.FONT_DIR
const fontFaces = FONT
  ? `
@font-face { font-family: 'Archivo'; src: url('file://${FONT}/archivo-latin-standard-normal.woff2') format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; }
@font-face { font-family: 'Source Serif 4'; src: url('file://${FONT}/source-serif-4-latin-standard-normal.woff2') format('woff2'); font-weight: 200 900; }
@font-face { font-family: 'Source Serif 4'; font-style: italic; src: url('file://${FONT}/source-serif-4-latin-standard-italic.woff2') format('woff2'); font-weight: 200 900; }
@font-face { font-family: 'JetBrains Mono'; src: url('file://${FONT}/jetbrains-mono-latin-400-normal.woff2') format('woff2'); font-weight: 400; }
@font-face { font-family: 'JetBrains Mono'; src: url('file://${FONT}/jetbrains-mono-latin-600-normal.woff2') format('woff2'); font-weight: 600; }`
  : ''

const css = `${fontFaces}
@page { size: A4; margin: 20mm 18mm 22mm; }
* { box-sizing: border-box; }
body { font-family: 'Source Serif 4', Georgia, serif; font-size: 10.8pt; line-height: 1.55; color: #1a2131; margin: 0; }
h1, h2, h3, h4, h5, .ui { font-family: 'Archivo', Arial, sans-serif; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; }
.cover .mark { font-family: 'Archivo'; font-weight: 850; font-stretch: 125%; font-size: 120pt; line-height: .85; letter-spacing: -0.03em; color: #2b44d6; margin-top: 30mm; }
.cover h1 { font-size: 26pt; font-stretch: 112%; margin: 10mm 0 4mm; }
.cover p { font-size: 13pt; color: #535d72; max-width: 130mm; }
.cover .foot { font-family: 'Archivo'; font-size: 10pt; color: #535d72; }
.toc { page-break-after: always; }
.toc h2 { font-size: 20pt; font-stretch: 110%; margin: 0 0 6mm; }
.toc .part { font-family: 'Archivo'; font-weight: 700; color: #535d72; margin: 5mm 0 1.5mm; font-size: 10pt; }
.toc a { display: flex; gap: 4mm; color: #1a2131; text-decoration: none; padding: 1.1mm 0; border-bottom: .2mm solid #dde1e8; font-family: 'Archivo'; font-size: 10.5pt; }
.toc a b { width: 8mm; color: #7f889b; font-stretch: 112%; }
.chapter { page-break-before: always; }
.chapter .n { font-family: 'Archivo'; font-weight: 800; font-stretch: 125%; color: #7f889b; font-size: 11pt; }
.chapter h1 { font-size: 24pt; font-stretch: 112%; line-height: 1.1; margin: 1mm 0 3mm; letter-spacing: -0.01em; }
.chapter .sum { color: #535d72; font-size: 11.5pt; margin: 0 0 6mm; }
h3 { font-size: 14pt; font-stretch: 108%; margin: 7mm 0 2mm; page-break-after: avoid; }
h4 { font-size: 11.5pt; margin: 5mm 0 1.5mm; page-break-after: avoid; }
h5 { font-size: 10.5pt; margin: 4mm 0 1mm; }
p, ul, ol { margin: 0 0 2.6mm; }
li { margin: .6mm 0; }
a { color: #2b44d6; }
code { font-family: 'JetBrains Mono', monospace; font-size: 8.6pt; background: #eef0f4; padding: .2mm 1mm; border-radius: 1mm; }
pre { background: #f3f4f7; border: .2mm solid #dde1e8; border-radius: 2mm; padding: 3mm 3.5mm; font-size: 8.3pt; line-height: 1.45; white-space: pre-wrap; word-break: break-word; page-break-inside: avoid; margin: 2.5mm 0 3.5mm; }
pre code { background: none; padding: 0; font-size: inherit; }
blockquote { margin: 3mm 0; padding: 2mm 4mm; border-left: .8mm solid #2b44d6; background: #f5f6f8; }
table { border-collapse: collapse; width: 100%; font-family: 'Archivo'; font-size: 9pt; margin: 2.5mm 0 4mm; page-break-inside: avoid; }
th, td { text-align: left; padding: 1.4mm 2mm; border-bottom: .2mm solid #dde1e8; vertical-align: top; }
th { border-bottom: .4mm solid #c6ccd7; }
.hljs-keyword, .hljs-built_in, .hljs-literal { color: #2b44d6; }
.hljs-string { color: #1c7a3d; } .hljs-number { color: #a35a00; }
.hljs-comment { color: #7b8497; font-style: italic; }
.hljs-title { color: #8a2aa0; } .hljs-type { color: #0b7a71; } .hljs-meta { color: #b8324a; }
`

const parts = [...new Set(chapters.map((c) => c.part))]
let html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>The 1800 Handbook</title><style>${css}</style></head><body>
<section class="cover">
  <div>
    <div class="mark">1800</div>
    <h1>The competitive programming handbook</h1>
    <p>From Codeforces 1150 to 1800 in one year: C++ for CP, problem solving, greedy, binary search, number theory, combinatorics, dynamic programming, graphs, trees, segment trees, strings, games and contest strategy. Written for rockettttt.</p>
  </div>
  <div class="foot">Companion to the 365-day plan at ${SITE.replace('https://', '')}. Every code snippet compiles with g++ -std=c++20 and was tested against brute force.</div>
</section>
<section class="toc"><h2>Contents</h2>`
for (const p of parts) {
  html += `<div class="part">${esc(p)}</div>`
  for (const c of chapters.filter((x) => x.part === p))
    html += `<a href="#ch-${c.id}"><b>${c.n}</b><span>${esc(c.title)}</span></a>`
}
html += `</section>`
for (const c of chapters) {
  const src = readFileSync(join(root, 'src/book', `${c.id}.md`), 'utf8')
  html += `<section class="chapter" id="ch-${c.id}"><div class="n">Chapter ${c.n}</div><h1>${esc(c.title)}</h1><p class="sum">${esc(c.summary)}</p>${render(c.id, src)}</section>`
}
html += `</body></html>`
process.stdout.write(html)
