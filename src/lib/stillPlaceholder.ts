import { thumbHashToDataURL } from 'thumbhash';

const placeholderUrls = new Map<string, string>();

/** The ThumbHash from codegen as a data URL (decoded once per hash), or `undefined`. */
export function placeholderUrl(hash: string | undefined): string | undefined {
  if (!hash) return undefined;
  let url = placeholderUrls.get(hash);
  if (!url) {
    try {
      const bytes = Uint8Array.from(atob(hash), (char) => char.charCodeAt(0));
      url = thumbHashToDataURL(bytes);
    } catch {
      return undefined;
    }
    placeholderUrls.set(hash, url);
  }
  return url;
}
