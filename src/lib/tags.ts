/** Cleans up a tag: lowercase, no '#', spaces become dashes. "Street Food" -> "street-food" */
export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/, '').toLowerCase().replace(/\s+/g, '-')
}

// A hashtag is '#' followed by letters/numbers/-/_ (works for Hindi etc. too),
// at the start or after a space. "# Heading" (with a space) is not a tag.
const HASHTAG = /(^|\s)#([\p{L}\p{N}_-]+)/gu

/** Pulls #tags out of quick-capture text. "Try #biryani here" -> text "Try here", tags ["biryani"] */
export function extractHashtags(text: string): { text: string; tags: string[] } {
  const tags = new Set<string>()
  const cleaned = text.replace(HASHTAG, (_m, space: string, tag: string) => {
    tags.add(normalizeTag(tag))
    return space
  })
  return { text: cleaned.replace(/[ \t]{2,}/g, ' ').trim(), tags: [...tags] }
}
