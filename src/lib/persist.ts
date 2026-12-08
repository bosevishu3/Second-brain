/**
 * Asks the browser to keep our data even when the phone is low on space.
 * Without this, Android/Chrome may delete IndexedDB data it considers "unimportant".
 * Chrome usually grants it automatically for installed PWAs.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false
  if (await navigator.storage.persisted()) return true
  return navigator.storage.persist()
}
