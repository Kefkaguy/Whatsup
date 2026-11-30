let pendingScript

export function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (pendingScript) return pendingScript
  pendingScript = new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.id = "cloudflare-turnstile-script"
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
    script.async = true
    script.defer = true
    const fail = () => {
      clearTimeout(timeout)
      script.remove()
      pendingScript = undefined
      reject(new Error("Human verification could not load."))
    }
    const timeout = setTimeout(fail, 15000)
    script.onload = () => {
      clearTimeout(timeout)
      if (window.turnstile) resolve(window.turnstile)
      else fail()
    }
    script.onerror = fail
    document.head.appendChild(script)
  })
  return pendingScript
}

export function turnstileErrorMessage(code) {
  const value = String(code || "")
  if (["110200", "400021"].includes(value)) return "The human check isn’t configured for this website address. Please contact support."
  if (["110100", "110110", "400020", "400070"].includes(value)) return "The human check is temporarily unavailable. Please contact support."
  return "The human check couldn’t finish. Check your connection and try again."
}
