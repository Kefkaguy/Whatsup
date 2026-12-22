import { lineEm } from "@/lib/type-fit"
import Stretch from "./Stretch"

// Breaks a sentence into short lines, then lets each one open out in turn.
export default function Breathe({ text, id, className }) {
  const lines = text.split(/\s+/).reduce((all, word) => {
    const last = all[all.length - 1]
    if (last && (last + " " + word).length <= 12) all[all.length - 1] = `${last} ${word}`
    else all.push(word)
    return all
  }, [])
  const longest = Math.max(...lines.map(lineEm), 7)
  return <h2 id={id} className={className} style={{ "--em": longest }}>{lines.map((line, index) => <Stretch key={index} from={50} to={150} start="top 95%" end="top 45%" style={{ display: "block", whiteSpace: "nowrap" }}>{line}{" "}</Stretch>)}</h2>
}
