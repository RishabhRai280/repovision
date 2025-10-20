import * as fs from "fs"
import * as path from "path"
import * as crypto from "crypto"

const CACHE_DIR = path.join(process.cwd(), ".cache", "git-viz")
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24 hours

interface CacheEntry {
  data: unknown
  timestamp: number
}

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true })
  }
}

function getCacheKey(repoUrl: string): string {
  return crypto.createHash("sha256").update(repoUrl).digest("hex")
}

function getCachePath(repoUrl: string): string {
  return path.join(CACHE_DIR, `${getCacheKey(repoUrl)}.json`)
}

export function getFromCache(repoUrl: string): unknown | null {
  try {
    ensureCacheDir()
    const cachePath = getCachePath(repoUrl)

    if (!fs.existsSync(cachePath)) {
      return null
    }

    const content = fs.readFileSync(cachePath, "utf-8")
    const entry: CacheEntry = JSON.parse(content)

    // Check if cache is expired
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      fs.unlinkSync(cachePath)
      return null
    }

    return entry.data
  } catch (error) {
    console.error("Cache read error:", error)
    return null
  }
}

export function saveToCache(repoUrl: string, data: unknown): void {
  try {
    ensureCacheDir()
    const cachePath = getCachePath(repoUrl)
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
    }
    fs.writeFileSync(cachePath, JSON.stringify(entry), "utf-8")
  } catch (error) {
    console.error("Cache write error:", error)
  }
}

export function clearCache(repoUrl?: string): void {
  try {
    if (repoUrl) {
      const cachePath = getCachePath(repoUrl)
      if (fs.existsSync(cachePath)) {
        fs.unlinkSync(cachePath)
      }
    } else {
      if (fs.existsSync(CACHE_DIR)) {
        fs.rmSync(CACHE_DIR, { recursive: true, force: true })
      }
    }
  } catch (error) {
    console.error("Cache clear error:", error)
  }
}
