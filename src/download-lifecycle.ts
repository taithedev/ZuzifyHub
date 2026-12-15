/** Progress belongs to one native invocation, not the cached installer. */
export async function trackedDownload<P, T>(
  start: (onProgress: (progress: P) => void) => Promise<T>,
  publish: (progress: P) => void,
  clear: () => void,
): Promise<T> {
  let active = true;
  try {
    return await start(progress => { if (active) publish(progress); });
  } finally {
    active = false;
    clear();
  }
}

/** Tauri rejects with either a string (Rust Err) or an Error object. */
export function nativeErrorMessage(error: unknown, fallback: string): string {
  const message = (typeof error === 'string' ? error : error instanceof Error ? error.message : '').trim();
  return message ? message.slice(0, 300) : fallback;
}
