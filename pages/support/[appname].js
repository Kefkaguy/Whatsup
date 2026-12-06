import SupportPage from "@/components/SupportPage"
import ContentUnavailable from "@/components/ContentUnavailable"
import { contentProps } from "@/lib/content/public-props.mjs"

export default function AppSupportPage({ app, catalog, contentUnavailable }) {
  return contentUnavailable ? <ContentUnavailable /> : <SupportPage key={app.slug} app={app} catalog={catalog} />
}

export async function getServerSideProps(context) {
  const result = await contentProps(context)
  if (result.props.contentUnavailable) return result
  const app = result.props.content.apps.find(app => app.slug === context.params.appname)
  return app ? { props: { app, catalog: result.props.content.apps } } : { notFound: true }
}
