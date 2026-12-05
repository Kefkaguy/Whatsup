import { handleUpload } from "@vercel/blob/client"
import { requireAdmin } from "../../lib/guard"

export const config = { api: { bodyParser: { sizeLimit: "16kb" } } }
export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).end() }
  // Blob's signed completion callback has no browser session. handleUpload verifies its signature.
  if (req.body?.type !== "blob.upload-completed" && !await requireAdmin(req, res)) return
  try {
    const result = await handleUpload({ body: req.body, request: req, onBeforeGenerateToken: async pathname => {
      if (!/^media\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(pathname)) throw new Error("Invalid filename")
      return { allowedContentTypes: ["image/jpeg", "image/png", "image/webp"], maximumSizeInBytes: 10 * 1024 * 1024, addRandomSuffix: true }
    }, onUploadCompleted: async () => {} })
    return res.json(result)
  } catch { return res.status(400).json({ error: "Upload failed. Use JPEG, PNG, or WebP up to 10 MB and try again." }) }
}
