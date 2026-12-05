import { apps } from "../apps.js"
import { schemas } from "./schema.mjs"

export const homeSeed = {
 title: "KefCore | Thoughtful apps for everyday life",
 description: "Thoughtful iPhone apps for pets, workouts, spending and storage. Explore BoxSpot, LiftCore, PetCare+ and SpendPause on the App Store.",
 eyebrow: "Independent apps for iPhone", headline: "Less clutter.\nMore life.",
 intro: "Small, considered apps for your pets, workouts, spending and storage. Private by default, and they work offline.",
 primaryLabel: "See the apps", primaryHref: "/#apps", secondaryLabel: "Our approach", secondaryHref: "/#approach",
 trust: ["Privacy first", "Offline ready", "No account needed", "Built with care"],
 featuredTitle: "Featured.\nMost loved.", featuredIntro: "Small apps for the everyday. Explore the collection and find a little more room for what matters.",
 featuredSlugs: apps.filter(a => a.featured).map(a => a.slug),
 approachTitle: "Technology should give you room to breathe.", principles: [
  { title: "Your life stays yours", text: "Personal information lives on your device. Privacy is the foundation." },
  { title: "Only what you need", text: "Clear interfaces, less friction between you and your day." },
  { title: "Ready when you are", text: "No account to create. Core features work offline." },
],
 ideaTitle: "Got a little “what if?”", ideaText: "Tell us about an offline app you wish existed. A small everyday problem could be the start of something useful.",
 supportTitle: "A little help goes a long way.", supportText: "Questions, ideas, or something not quite right? We’re here.",
}
export const portfolioSeed = {
 name: "Erik Gaboyan", initials: "eg", title: "Erik Gaboyan | Developer & designer",
 description: "Erik Gaboyan: web developer, app developer and designer in Glendale, California. Websites, private iPhone apps and Roblox games. Open to freelance work.",
 availability: "Open to freelance work", role: "Web developer, app developer and designer.", location: "Based in Glendale, CA. Building websites, iPhone apps and Roblox games.",
 headline: "I make useful little things that look and feel good.", intro: "From clean full-stack websites to simple, private iPhone apps. I handle the design and the code, so the whole thing feels like one idea.",
 workIntro: "Mostly built under my studio, KefCore.", aboutTitle: "One person, four crafts.", languages: "I speak English, Russian and Armenian.",
 email: "hello@kefcore.com", githubUrl: "https://github.com/Kefkaguy", contactTitle: "Have a project in mind?",
 stack: [
  { label: "Languages", tools: ["JavaScript", "TypeScript", "Bash / Shell", "SQL", "HTML", "CSS"] },
  { label: "Frontend", tools: ["React", "Next.js", "Tailwind CSS"] },
  { label: "Backend and data", tools: ["MongoDB", "MySQL", "PostgreSQL", "SQLite", "Firebase", "Supabase"] },
  { label: "Runtime", tools: ["Node.js", "npm"] },
  { label: "DevOps", tools: ["Git", "GitHub", "GitLab", "Docker"] },
  { label: "Systems and servers", tools: ["Linux", "Ubuntu", "Windows", "macOS", "Apache", "Nginx"] },
  { label: "API and testing", tools: ["Postman"] },
  { label: "Editors", tools: ["Visual Studio Code", "Visual Studio", "PyCharm"] },
], crafts: [
  { title: "Web", text: "Fast, clean sites and web apps with React and Next.js." },
  { title: "Apps", text: "Native iPhone apps in Swift that are simple and private." },
  { title: "Games", text: "Roblox games scripted in Luau." },
  { title: "Design", text: "Interfaces and visuals in Figma, Photoshop and Canva." },
],
 projects: [
 { title: "KefTrade", description: "A research and simulation platform for trading ideas.", href: "https://github.com/Kefkaguy/KefTrade", type: "Python · FastAPI · PostgreSQL" },
 { title: "KefCore website", description: "The studio site, with a featured shelf and an all-apps directory.", href: "/", type: "Next.js · Tailwind CSS" },
 ],
 webProjects: [
  { id: "chic-design", title: "Chic Design", category: "Business sites", kind: "Salon website", url: "https://chicdesign.vercel.app/", description: "An editorial salon website with bold typography, a service menu, and a direct path to contact.", tone: "rust" },
  { id: "california-detail", title: "California Detail Shop", category: "Business sites", kind: "Auto detailing website", url: "https://caldetail.vercel.app/", description: "A detailing website that brings services, a visual gallery, and contact details into one place.", tone: "blue" },
  { id: "overhaul", title: "OverHaul", category: "Experiments", kind: "Civic platform concept", url: "https://over-haul.vercel.app/", description: "A civic platform concept for reporting local problems, voting on priorities, and following fixes.", tone: "amber" },
  { id: "kefka-3d", title: "Kefka in 3D", category: "Portfolios", kind: "Generative design portfolio", url: "https://portfolio3d-gamma-topaz.vercel.app/", description: "A design portfolio exploring moving forms, 3D presentation, and a distinctive visual identity.", tone: "purple" },
  { id: "kefka-portfolio", title: "Kefka / Developer", category: "Portfolios", kind: "Personal portfolio experiment", url: "https://portfolio2-beige-five.vercel.app/", description: "A developer portfolio experiment with oversized lettering and a bold project showcase.", tone: "green" },
  { id: "kefka-studio", title: "Kefka / Digital Studio", category: "Portfolios", kind: "Studio portfolio experiment", url: "https://kefka1.vercel.app/", description: "A digital studio concept exploring dramatic typography, project presentation, and a contact section.", tone: "slate" },
].map(p => ({ title: p.title, description: p.description, href: p.url, type: p.kind })),
}
export function seedRecords() {
 const now = new Date().toISOString()
 const normalized = apps.map((app, order) => ({ ...app, order, iconPath: app.iconPath || `/apps/${app.slug}-icon.jpg`, screenshots: app.screenshots ?? [1, 2, 3] }))
 return [...normalized.map(app => ({ _id: `app:${app.slug}`, kind: "app", value: app })), { _id: "home", kind: "home", value: homeSeed }, { _id: "portfolio", kind: "portfolio", value: portfolioSeed }].map(({ value, ...record }) => {
   const parsed = schemas[record.kind].parse(value)
   return { ...record, draft: parsed, published: parsed, revision: 1, createdAt: now, updatedAt: now, publishedAt: now, ...(record.kind === "app" ? { lockedSlug: parsed.slug } : {}) }
 })
}
