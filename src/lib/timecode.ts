export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const whole = Math.floor(clamped);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${rest.toString().padStart(2, '0')}`;
}

/** `m:ss.t`: a take's length, where a tenth of a second is the difference that matters. */
export function formatTimecodeTenths(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const tenthsTotal = Math.floor(clamped * 10 + 1e-6);
  const whole = Math.floor(tenthsTotal / 10);
  return `${formatTimecode(whole)}.${tenthsTotal % 10}`;
}

/**
 * Seconds for a `?t=` link: `83`, `83s`, `1:23`, `1:02:03`, `1m23s`, `1h2m3s` (decimals allowed on
 * the seconds). `undefined` for anything else, so a mangled link just starts at the top.
 */
export function parseTimeParam(value: string | null | undefined): number | undefined {
  const text = value?.trim().toLowerCase();
  if (!text) return undefined;
  const plain = /^(\d+(?:\.\d+)?)s?$/.exec(text);
  if (plain) return Number(plain[1]);
  const colon = /^(?:(\d+):)?(\d{1,3}):([0-5]\d(?:\.\d+)?)$/.exec(text);
  if (colon) return Number(colon[1] ?? 0) * 3600 + Number(colon[2]) * 60 + Number(colon[3]);
  const units = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+(?:\.\d+)?)s)?$/.exec(text);
  if (units && (units[1] ?? units[2] ?? units[3]) !== undefined) {
    return Number(units[1] ?? 0) * 3600 + Number(units[2] ?? 0) * 60 + Number(units[3] ?? 0);
  }
  return undefined;
}

/** The `?t=` value for a position: whole seconds, the form every player accepts. */
export function formatTimeParam(seconds: number): string {
  return String(Math.max(0, Math.floor(seconds)));
}
