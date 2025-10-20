import type { RequestHandler } from "@sveltejs/kit"

export const POST: RequestHandler = async ({ request }) => {
  try {
    // Dynamic imports for server-only modules
    const { analyzeRepository } = await import("$lib/server/git-parser")
    const { getFromCache, saveToCache } = await import("$lib/server/cache")

    const { url } = await request.json()

    if (!url || typeof url !== "string") {
      return new Response(JSON.stringify({ error: "Invalid repository URL" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Validate it's a git URL
    if (!url.includes("github.com") && !url.includes("gitlab.com") && !url.includes("git")) {
      return new Response(JSON.stringify({ error: "Please provide a valid Git repository URL" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    const cached = getFromCache(url)
    if (cached) {
      console.log(`Serving from cache: ${url}`)
      return new Response(JSON.stringify({ ...cached, fromCache: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    }

    const data = await analyzeRepository(url)

    saveToCache(url, data)

    return new Response(JSON.stringify({ ...data, fromCache: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    console.error("API Error:", error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Failed to analyze repository" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
