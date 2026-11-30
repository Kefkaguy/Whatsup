import { test } from "node:test"
import assert from "node:assert/strict"
import { access } from "node:fs/promises"
import { apps, getAppBySlug, getCollectionApps, getCollectionProgress } from "../lib/apps.js"

test("App Store and Windows goals count releases in their own collection", () => {
  const catalog = [
    { slug: "iphone", collection: "app-store", status: "released", storeUrl: "https://apps.apple.com/app/id1" },
    { slug: "desktop", collection: "windows", status: "released", downloadUrl: "https://example.com/download" },
    { slug: "upcoming", collection: "app-store", status: "coming-soon", storeUrl: "https://apps.apple.com/app/id2" },
    { slug: "missing-link", collection: "windows", status: "released" },
  ]
  assert.equal(getCollectionProgress("app-store", catalog).shippedCount, 1)
  assert.equal(getCollectionProgress("app-store", catalog).goal, 50)
  assert.equal(getCollectionProgress("windows", catalog).shippedCount, 1)
  assert.equal(getCollectionProgress("windows", catalog).goal, 30)
  const nextRelease = { slug: "next", collection: "windows", status: "released", downloadUrl: "https://example.com/next" }
  const updated = [...catalog, nextRelease]
  assert.equal(getCollectionApps("windows", updated).length, 3)
  assert.equal(getCollectionProgress("windows", updated).shippedCount, 2)
  assert.equal(getCollectionProgress("windows", updated).remaining, 28)
  assert.equal(getCollectionProgress("app-store", updated).shippedCount, 1)
  assert.throws(() => getCollectionProgress("unknown", catalog), /Unknown app collection/)
})

test("SpendPause is a downloadable App Store release with complete published artwork", async () => {
  const app = getAppBySlug("spendpause")
  assert.equal(app.status, "released")
  assert.equal(app.collection, "app-store")
  assert.equal(new URL(app.storeUrl).hostname, "apps.apple.com")
  assert.ok(app.storeUrl.endsWith("id6820374407"))
  assert.ok(app.screenshots.length > 0)
  for (const path of [app.iconPath, ...app.screenshots.map(number => `/apps/${app.slug}-${number}.jpg`)]) {
    await access(new URL(`../public${path}`, import.meta.url))
  }
  assert.ok(app.faq.every(item => !/coming soon/i.test(item.answer)))
})

test("the production catalogs have consistent collection membership and release links", () => {
  assert.ok(getCollectionApps("windows").some(app => app.slug === "kefcull"))
  assert.ok(getCollectionApps("app-store").every(app => app.slug !== "kefcull"))
  assert.equal(getCollectionProgress("app-store").releasedApps.length + getCollectionProgress("windows").releasedApps.length, apps.filter(app => app.status === "released").length)
})
