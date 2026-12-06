import { contentProps } from "./public-props.mjs"
export async function productProps(context, slug = context.params?.slug) {
  const result = await contentProps(context)
  if (result.props.contentUnavailable) return result
  const app = result.props.content.apps.find(app => app.slug === slug)
  return app ? { props: { app } } : { notFound: true }
}
