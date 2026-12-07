import { Marked, type Tokens } from 'marked'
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
hljs.registerAliases(['c++', 'cc'], { languageName: 'cpp' })
hljs.registerAliases(['text', 'txt'], { languageName: 'plaintext' })

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64)
}

export interface Heading {
  id: string
  text: string
  depth: number
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

export function renderMarkdown(src: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = []
  const seen = new Map<string, number>()
  const md = new Marked(
    markedHighlight({
      emptyLangClass: 'hljs',
      langPrefix: 'hljs language-',
      highlight(code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'plaintext'
        return hljs.highlight(code, { language }).value
      },
    }),
  )
  md.use({
    gfm: true,
    renderer: {
      heading(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, tok: Tokens.Heading) {
        const inner = this.parser.parseInline(tok.tokens)
        const plain = tok.text.replace(/[*`]/g, '')
        let id = slugify(plain) || `section`
        const n = seen.get(id) ?? 0
        seen.set(id, n + 1)
        if (n) id = `${id}-${n}`
        if (tok.depth === 2 || tok.depth === 3) headings.push({ id, text: plain, depth: tok.depth })
        return `<h${tok.depth} id="${id}">${inner}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${tok.depth}>\n`
      },
      link(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, tok: Tokens.Link) {
        const text = this.parser.parseInline(tok.tokens)
        const ext = /^https?:/.test(tok.href)
        const title = tok.title ? ` title="${esc(tok.title)}"` : ''
        return `<a href="${esc(tok.href)}"${title}${ext ? ' target="_blank" rel="noreferrer"' : ''}>${text}</a>`
      },
      table(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, tok: Tokens.Table) {
        const head = tok.header.map((c) => `<th${c.align ? ` style="text-align:${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</th>`).join('')
        const rows = tok.rows
          .map((r) => `<tr>${r.map((c) => `<td${c.align ? ` style="text-align:${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`)
          .join('')
        return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`
      },
    },
  })
  const html = md.parse(src) as string
  return { html, headings }
}

export function readingMinutes(src: string): number {
  let codeLines = 0
  const prose = src.replace(/```[\s\S]*?```/g, (m) => {
    codeLines += m.split('\n').length - 2
    return ' '
  })
  const words = prose.split(/\s+/).filter(Boolean).length
  return Math.max(3, Math.round(words / 220 + codeLines / 20))
}
