/** Map raw network/auth errors to readable copy for users. */
export function friendlyAuthMessage(e: unknown): string {
  const msg = (e as any)?.message || String(e);
  if (
    /UnknownHost|Failed to fetch|Network request failed|fetch failed|timed out|ENOTFOUND|ECONNREFUSED|offline|Unable to resolve host/i.test(
      msg
    )
  ) {
    return 'No internet connection. Check your connection and try again.';
  }
  return msg;
}
