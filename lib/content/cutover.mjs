export function adminAppUrl(env = process.env) {
  if (!env.ADMIN_APP_URL) return null
  try {
    const url = new URL(env.ADMIN_APP_URL)
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null
    if (url.protocol !== "https:" && !(env.NODE_ENV !== "production" && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return null
    return url.origin
  } catch { return null }
}
