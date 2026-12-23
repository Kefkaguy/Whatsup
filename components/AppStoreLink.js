import { ArrowUpRight, Download } from "lucide-react"
import { FaApple, FaWindows } from "react-icons/fa"

// A link straight to a file downloads in place; a release page opens in a new tab.
export const isFileDownload = url => /\.(?:exe|msi|msix|zip)$/i.test(url || "")

export default function AppStoreLink({ app, className = "" }) {
  const direct = isFileDownload(app.downloadUrl)
  if (app.downloadUrl) return <a href={app.downloadUrl} {...(direct ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={`store-button windows-download ${className}`}><FaWindows size={24} aria-hidden="true" /><span><small>Download for</small>{" "}<strong>{app.platform}</strong></span><span className="sr-only">: {app.name}{direct ? "" : " (opens in a new tab)"}</span>{direct ? <Download size={18} aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}</a>
  if (!app.storeUrl) return <span className={`store-button is-coming-soon ${className}`}><FaApple size={25} aria-hidden="true" /><span><small>Coming soon to</small>{" "}<strong>iPhone</strong></span><span className="sr-only">: {app.name}</span></span>
  return (
    <a href={app.storeUrl} target="_blank" rel="noopener noreferrer" className={`store-button ${className}`}>
      <FaApple size={25} aria-hidden="true" />
      <span><small>Download on the</small>{" "}<strong>App Store</strong></span>
      <span className="sr-only"> for {app.name} (opens in a new tab)</span>
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  )
}
