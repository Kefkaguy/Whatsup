import Head from "next/head"

export default function ContentUnavailable() {
  return <><Head><title>Temporarily unavailable | KefCore</title><meta name="robots" content="noindex" /></Head><main style={{ padding: "160px 24px", maxWidth: 720, margin: "auto" }}><h1>We’ll be back shortly.</h1><p>We couldn’t load this page’s content. Please refresh in a moment.</p><a href="mailto:support@kefcore.com">Contact support</a></main></>
}
