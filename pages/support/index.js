import SupportPage from "@/components/SupportPage"
import ContentUnavailable from "@/components/ContentUnavailable"
export { contentProps as getServerSideProps } from "@/lib/content/public-props.mjs"

export default function SupportCenter({ content, contentUnavailable }) {
  return contentUnavailable ? <ContentUnavailable /> : <SupportPage catalog={content.apps} />
}
