import View from "@/components/content/PortfolioPage"
import ContentUnavailable from "@/components/ContentUnavailable"
export { contentProps as getServerSideProps } from "@/lib/content/public-props.mjs"
export default function Page({ content, contentUnavailable }) { return contentUnavailable ? <ContentUnavailable /> : <View content={content} /> }
