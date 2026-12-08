// [[Wiki links]]: writing [[Some Title]] in an item's notes links to the item with that title.
// Matching ignores upper/lower case and extra spaces.

const LINK = /\[\[([^[\]\n]+?)\]\]/g
// Code (`like this` or ``` blocks ```) is left alone, so you can write [[ ]] literally there.
const CODE = /```[\s\S]*?```|`[^`\n]*`/g

export function normTitle(title: string): string {
  return title.trim().replace(/\s+/g, ' ').toLowerCase()
}

/** The (normalised) titles an item's notes link to. */
export function linkTitles(body: string): string[] {
  const titles = new Set<string>()
  for (const m of body.replace(CODE, '').matchAll(LINK)) titles.add(normTitle(m[1]))
  return [...titles]
}

/** Turns [[Title]] into a normal markdown link with a special "wiki:" address, for display. */
export function wikiLinksToMarkdown(body: string): string {
  // Split out code first so links inside code stay as plain text.
  return body
    .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(LINK, (_m, t: string) => `[${t.trim()}](wiki:${encodeURIComponent(t.trim())})`),
    )
    .join('')
}

/** Replaces every [[oldTitle]] (any case) with [[newTitle]] in some notes. */
export function renameLinks(body: string, oldTitle: string, newTitle: string): string {
  const old = normTitle(oldTitle)
  return body.replace(LINK, (m, t: string) => (normTitle(t) === old ? `[[${newTitle.trim()}]]` : m))
}
