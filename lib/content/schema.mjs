import { z } from "zod"

const text = z.string().trim().max(5000)
const required = text.min(1)
const list = z.array(text).max(100)
export const safeLink = z.string().max(2048).refine(value => value === "" || (/^\/(?!\/|\\)/.test(value) && !/[\\\r\n]/.test(value)) || /^https:\/\//.test(value) && (() => { try { const u = new URL(value); return !u.username && !u.password } catch { return false } })(), "Use an internal path or HTTPS URL.")
export const imageSchema = z.object({ url: safeLink.refine(value => value.startsWith("/apps/") || value.startsWith("/brand/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(value), "Choose an uploaded image."), alt: text.default("") }).strict()
export const reservedSlugs = new Set(["api", "admin", "support", "ideas", "portfolio", "windows", "privacy", "terms", "eula", "data-deletion", "services", "login", "preview", "_next", "404", "500"])
const slug = z.string().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).refine(value => !reservedSlugs.has(value), "This address is reserved.")
const faq = z.object({ question: required, answer: z.union([required, z.array(required).min(1).max(100)]), ordered: z.boolean().optional() }).strict()
export const appSchema = z.object({
  slug, collection: z.enum(["app-store", "windows"]), status: z.enum(["released", "coming-soon"]),
  name: required, appName: text.default(""), summary: text.default(""), category: required,
  headline: required, shortDescription: required, featured: z.boolean().default(false), order: z.number().int().min(0).default(0),
  releasedAt: z.string().regex(/^(?:\d{4}-\d{2}-\d{2})?$/).default(""), storeUrl: safeLink.default(""), downloadUrl: safeLink.default(""),
  icon: text.default(""), iconPath: safeLink.default(""), iconImage: imageSchema.optional(), heroImage: imageSchema.optional(),
  screenshots: z.array(z.union([z.number().int().positive(), imageSchema])).max(30).default([]),
  theme: z.enum(["forest", "blue", "sage", "pause", "cull", "custom"]).default("sage"),
  colors: z.object({ background: z.string().regex(/^#[0-9a-fA-F]{6}$/), text: z.string().regex(/^#[0-9a-fA-F]{6}$/), accent: z.string().regex(/^#[0-9a-fA-F]{6}$/) }).strict().optional(),
  features: list.default([]), proFeatures: list.default([]), descriptionParagraphs: list.default([]), faq: z.array(faq).max(100).default([]),
  productSections: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), eyebrow: text, title: required, text, points: list }).strict()).max(30).default([]),
  privacyPath: safeLink.default("/privacy"), legalLinks: z.array(z.object({ label: required, href: safeLink }).strict()).max(10).optional(),
  supportEmail: z.string().email().default("support@kefcore.com"), developer: text.default("Erik Gaboyan"), responseTime: text.default(""),
  supportSubtitle: text.default(""), supportIntro: text.default(""), supportAbout: text.default(""), supportFooter: text.default(""),
  platform: text.default(""), version: text.default(""), artworkType: z.enum(["kefcull", "standard"]).default("standard"), productNote: text.default(""),
  detailHeading: text.default(""), detailEyebrow: text.default(""), downloadHeading: text.default(""), downloadDescription: text.default(""),
}).strict()

export const homeSchema = z.object({
  title: required, description: required, eyebrow: text, headline: required, intro: text,
  primaryLabel: required, primaryHref: safeLink, secondaryLabel: required, secondaryHref: safeLink,
  trust: list, featuredTitle: required, featuredIntro: text, featuredSlugs: z.array(slug).max(30),
  approachTitle: required, principles: z.array(z.object({ title: required, text }).strict()).max(20),
  ideaTitle: required, ideaText: text, supportTitle: required, supportText: text,
}).strict()
const project = z.object({ title: required, description: text, href: safeLink, type: text, image: imageSchema.optional() }).strict()
export const portfolioSchema = z.object({
  name: required, initials: required, title: required, description: text, availability: text, role: text, location: text,
  headline: required, intro: text, workIntro: text, aboutTitle: required, languages: text,
  email: z.string().email(), githubUrl: safeLink, contactTitle: text,
  stack: z.array(z.object({ label: required, tools: list }).strict()).max(30),
  crafts: z.array(z.object({ title: required, text }).strict()).max(20),
  projects: z.array(project).max(100), webProjects: z.array(project).max(100),
}).strict()
export const schemas = { app: appSchema, home: homeSchema, portfolio: portfolioSchema }
export function publicationIssues(kind, value) {
  if (kind !== "app") return []
  const issues = []
  if (!value.iconImage && !value.iconPath) issues.push("Add an app icon.")
  if (value.artworkType !== "kefcull" && !value.heroImage && !value.screenshots.length) issues.push("Add a hero image or screenshot.")
  if (!value.faq.length) issues.push("Add at least one support question and answer.")
  if (value.status === "released" && !(value.collection === "windows" ? value.downloadUrl : value.storeUrl)) issues.push("Released apps need a download link.")
  if (value.collection === "app-store" && value.storeUrl && !/^https:\/\/apps\.apple\.com\//.test(value.storeUrl)) issues.push("Use an App Store URL for iPhone apps.")
  if (value.theme === "custom" && !value.colors) issues.push("Choose your custom theme colors.")
  return issues
}
