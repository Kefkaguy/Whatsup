import SupportPage from "@/components/SupportPage"
import { apps, getAppBySlug } from "@/lib/apps"

export default function AppSupportPage({ app }) {
  return <SupportPage key={app.slug} app={app} />
}

export function getStaticPaths() {
  return { paths: apps.map(app => ({ params: { appname: app.slug } })), fallback: false }
}

export function getStaticProps({ params }) {
  const app = getAppBySlug(params.appname)
  return app ? { props: { app } } : { notFound: true }
}
