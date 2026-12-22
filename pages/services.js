import Head from "next/head"
import { ArrowUpRight } from "lucide-react"
import CollectionLayout from "@/components/CollectionLayout"
import Breathe from "@/components/motion/Breathe"
import styles from "@/styles/Home.module.css"

const services = [
  { title: "Website design", text: "Clear, thoughtful interfaces that bring your brand to life." },
  { title: "Development", text: "Responsive websites built around your business and your audience." },
  { title: "SEO and CMS", text: "A solid foundation for discovery, with content you can manage." },
]

export default function Services() {
  return <CollectionLayout>
    <Head><title>Design & Development | KefCore</title><meta name="description" content="Website design, development, SEO and CMS services from KefCore." /></Head>
    <main id="main-content">
      <section className={`${styles.wrap} ${styles.servicesHero}`}><h1>Your next idea. Thoughtfully built.</h1><div><p>We bring the same care behind our apps to websites. Let’s make something useful, clear, and distinctly yours.</p><a href="https://www.fiverr.com/s/DB774dV" target="_blank" rel="noopener noreferrer" className="btn">Work with us <ArrowUpRight size={18} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></div></section>
      <section className={styles.approach} aria-labelledby="services-title"><div className={styles.wrap}>
        <Breathe id="services-title" text="Design and development" className={styles.breathe} />
        <div className={styles.principles}>{services.map(service => <div key={service.title}><h3>{service.title}</h3><p>{service.text}</p></div>)}</div>
      </div></section>
    </main>
  </CollectionLayout>
}
