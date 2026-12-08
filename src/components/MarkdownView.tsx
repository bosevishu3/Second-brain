import Markdown, { defaultUrlTransform } from 'react-markdown'
import { wikiLinksToMarkdown } from '../lib/links'
import WikiLink from './WikiLink'

/** Shows markdown notes formatted, with [[links]] turned into tappable item links. */
export default function MarkdownView({ text }: { text: string }) {
  return (
    <div className="markdown">
      <Markdown
        // react-markdown blocks unknown address types for safety; allow our own "wiki:" ones.
        urlTransform={(url) => (url.startsWith('wiki:') ? url : defaultUrlTransform(url))}
        components={{
          a: ({ href, children }) =>
            href?.startsWith('wiki:') ? (
              <WikiLink title={decodeURIComponent(href.slice(5))}>{children}</WikiLink>
            ) : (
              <a href={href} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                {children}
              </a>
            ),
        }}
      >
        {wikiLinksToMarkdown(text)}
      </Markdown>
    </div>
  )
}
