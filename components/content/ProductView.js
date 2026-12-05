import AppProductPage from "@/components/AppProductPage"
import ContentUnavailable from "@/components/ContentUnavailable"
export default function ProductView({ app, contentUnavailable }) { return contentUnavailable ? <ContentUnavailable /> : <AppProductPage app={app} /> }
