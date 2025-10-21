import type { RequestHandler } from "@sveltejs/kit"
import { json } from "@sveltejs/kit"
import { analyzeRepository } from "$lib/server/git-parser"
import { getFromCache, saveToCache } from "$lib/server/cache"
import { createJob, updateJob, getJob } from "$lib/server/jobs"
import { randomBytes } from "crypto"

export const POST: RequestHandler = async ({ request }) => {
  const { url } = await request.json()

  if (!url || typeof url !== "string" || !url.trim()) {
    return json({ error: "A valid repository URL is required" }, { status: 400 })
  }

  // Basic URL validation
  if (!url.includes("github.com") && !url.includes("gitlab.com") && !url.includes(".git")) {
    return json({ error: "Please provide a valid Git repository URL" }, { status: 400 })
  }

  // Check cache first
  const cachedData = getFromCache(url)
  if (cachedData) {
    console.log(`Serving from cache: ${url}`)
    return json({ fromCache: true, data: cachedData })
  }

  // --- Job Creation ---
  const jobId = randomBytes(16).toString("hex")
  createJob(jobId)

  // --- Start Analysis Asynchronously ---
  // We don't wait for this to finish.
  ;(async () => {
    try {
      // This is the corrected line: We now pass the progress callback.
      const data = await analyzeRepository(url, (progress, stage) => {
        updateJob(jobId, { progress, stage })
      })

      saveToCache(url, data)
      updateJob(jobId, { status: "complete", progress: 100, stage: "Complete", result: data })
    } catch (error) {
      console.error("Background analysis error:", error)
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred"
      updateJob(jobId, { status: "error", error: errorMessage, stage: "Failed" })
    }
  })()

  // Immediately return the Job ID
  return json({ jobId }, { status: 202 })
}
