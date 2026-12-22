// Scene colours are picked from each app's own artwork, so its posters sit well on them.
const ink = "#14261d"
const themes = {
  forest: { background: "#3b2390", color: "#ffffff", accent: "#e6ec4b", accentInk: ink },
  blue: { background: "#7bea96", color: "#0d1a12", accent: "#0d1a12", accentInk: "#ffffff" },
  sage: { background: "#f6b3c4", color: ink, accent: ink, accentInk: "#ffffff" },
  pause: { background: "#2f55d4", color: "#ffffff", accent: "#ffb62e", accentInk: ink },
  cull: { background: "#bfd6a4", color: ink, accent: ink, accentInk: "#ffffff" },
}

export function getAppTheme(app) {
  if (app.colors) return { background: app.colors.background, color: app.colors.text, accent: app.colors.accent, accentInk: ink }
  return themes[app.theme] || themes.sage
}
export function getAppIcon(app) {
  return app.iconImage?.url || app.iconPath || `/apps/${app.slug}-icon.jpg`
}
export function getAppImages(app) {
  return (app.screenshots ?? [1, 2, 3]).map(item => typeof item === "number" ? { url: `/apps/${app.slug}-${item}.jpg`, alt: `${app.name} App Store preview ${item}` } : item)
}
export const themeVars = theme => ({ "--scene": theme.background, "--scene-ink": theme.color, "--scene-accent": theme.accent, "--scene-accent-ink": theme.accentInk })

export function isDark(hex) {
  const [r, g, b] = [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16))
  return r * 0.299 + g * 0.587 + b * 0.114 < 130
}
