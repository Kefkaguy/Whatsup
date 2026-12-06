import Head from "next/head"
import { protectedPage } from "../../lib/guard"
import { getIdeasDb } from "@/lib/ideas-server.mjs"
import { serialize, publishedContent } from "@/lib/content/store.mjs"
import HomePage from "@/components/content/HomePage"
import PortfolioPage from "@/components/content/PortfolioPage"
import AppProductPage from "@/components/AppProductPage"
import Navbar from "@/components/navbar/Navbar"

export async function getServerSideProps(context) {
  const guard = await protectedPage(context)
  if (guard.redirect) return guard
  try {
    const db = await getIdeasDb()
    const record = await db.collection("content").findOne({ _id: context.params.id })
    if (!record) return { notFound: true }
    const content = await publishedContent()
    if (record.kind === "app") content.apps = [...content.apps.filter(app => app.slug !== record.draft.slug), record.draft]
    else content[record.kind] = record.draft
    return { props: { record: serialize(record), content } }
  } catch { context.res.statusCode = 503; return { props: { unavailable: true } } }
}
export default function Preview({ record, content, unavailable }) {
  return <><Head><meta name="robots" content="noindex,nofollow" /></Head><div className="preview-bar"><strong>Draft preview</strong><span>Your live site is unchanged.</span><button onClick={() => window.close()}>Close preview</button></div>{unavailable ? <main className="admin-error">Preview is unavailable. Initialize site content and retry.</main> : <div className="preview-content"><Navbar />{record.kind === "app" ? <AppProductPage app={record.draft} /> : record.kind === "home" ? <HomePage content={content} /> : <PortfolioPage content={content} />}</div>}</>
}
