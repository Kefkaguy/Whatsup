import { publishedContent } from "./store.mjs"
import { reportIdeasFailure } from "../ideas-diagnostics.mjs"

export async function contentProps({ res }) {
  res.setHeader("Cache-Control", "private, no-store")
  try { return { props: { content: await publishedContent() } } }
  catch (error) {
    reportIdeasFailure("load-content", error)
    res.statusCode = 503
    return { props: { contentUnavailable: true } }
  }
}
