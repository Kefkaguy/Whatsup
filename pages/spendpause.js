import { productProps } from "@/lib/content/product-props.mjs"
export { default } from "@/components/content/ProductView"
export const getServerSideProps = context => productProps(context, "spendpause")
