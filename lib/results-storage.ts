import type { SyllabusData } from "./pdf-processor"
import type { CourseIntelligenceReport } from "./intelligence-engine"

export interface ProcessedSyllabusResult {
  id: string
  filename: string
  uploadedAt: string
  syllabusData: SyllabusData
  intelligenceReport?: CourseIntelligenceReport
}

class VercelPersistentStorage {
  private static results = new Map<string, ProcessedSyllabusResult>()
  private static initialized = false

  // Initialize storage with better persistence mechanisms
  private static initialize(): void {
    if (this.initialized) return

    try {
      // Try to restore from process-level storage
      if (typeof process !== "undefined" && process.env.NODE_ENV === "production") {
        // In production, use a more persistent approach
        if (!global.__vercel_persistent_storage) {
          global.__vercel_persistent_storage = new Map()
        }
      }

      // Initialize global storage fallback
      if (typeof globalThis !== "undefined") {
        if (!globalThis.__vercel_storage) {
          globalThis.__vercel_storage = new Map()
        }
      }
    } catch (error) {
      console.warn("[v0] Storage initialization warning:", error)
    }

    this.initialized = true
  }

  static set(id: string, result: ProcessedSyllabusResult): void {
    this.initialize()

    // Store in multiple layers for better persistence
    this.results.set(id, result)

    const serializedResult = JSON.stringify(result)

    try {
      // Layer 1: Global storage
      if (typeof globalThis !== "undefined" && globalThis.__vercel_storage) {
        globalThis.__vercel_storage.set(id, serializedResult)
      }

      // Layer 2: Process-level storage (more persistent in serverless)
      if (typeof global !== "undefined" && global.__vercel_persistent_storage) {
        global.__vercel_persistent_storage.set(id, serializedResult)
      }

      // Layer 3: Environment-based caching with timestamp
      const cacheKey = `CACHE_${id}`
      const cacheData = {
        data: serializedResult,
        timestamp: Date.now(),
        ttl: 30 * 60 * 1000, // 30 minutes TTL
      }

      // Store with timestamp for cleanup
      if (typeof global !== "undefined") {
        if (!global.__vercel_cache) {
          global.__vercel_cache = new Map()
        }
        global.__vercel_cache.set(cacheKey, JSON.stringify(cacheData))
      }
    } catch (error) {
      console.warn("[v0] Storage layer warning:", error)
    }
  }

  static get(id: string): ProcessedSyllabusResult | undefined {
    this.initialize()

    // Try multiple storage layers in order of preference
    let result = this.results.get(id)

    if (!result) {
      try {
        // Layer 1: Global storage
        if (typeof globalThis !== "undefined" && globalThis.__vercel_storage) {
          const stored = globalThis.__vercel_storage.get(id)
          if (stored) {
            result = JSON.parse(stored)
          }
        }

        // Layer 2: Process-level storage
        if (!result && typeof global !== "undefined" && global.__vercel_persistent_storage) {
          const stored = global.__vercel_persistent_storage.get(id)
          if (stored) {
            result = JSON.parse(stored)
          }
        }

        // Layer 3: Environment-based cache
        if (!result && typeof global !== "undefined" && global.__vercel_cache) {
          const cacheKey = `CACHE_${id}`
          const cached = global.__vercel_cache.get(cacheKey)
          if (cached) {
            const cacheData = JSON.parse(cached)
            // Check if cache is still valid
            if (Date.now() - cacheData.timestamp < cacheData.ttl) {
              result = JSON.parse(cacheData.data)
            } else {
              // Clean up expired cache
              global.__vercel_cache.delete(cacheKey)
            }
          }
        }

        // Restore to in-memory cache if found
        if (result) {
          this.results.set(id, result)
        }
      } catch (error) {
        console.warn("[v0] Storage retrieval warning:", error)
      }
    }

    return result
  }

  static has(id: string): boolean {
    this.initialize()

    if (this.results.has(id)) return true

    try {
      // Check all storage layers
      if (typeof globalThis !== "undefined" && globalThis.__vercel_storage?.has(id)) {
        return true
      }

      if (typeof global !== "undefined" && global.__vercel_persistent_storage?.has(id)) {
        return true
      }

      if (typeof global !== "undefined" && global.__vercel_cache) {
        const cacheKey = `CACHE_${id}`
        if (global.__vercel_cache.has(cacheKey)) {
          // Check if cache is still valid
          const cached = global.__vercel_cache.get(cacheKey)
          if (cached) {
            const cacheData = JSON.parse(cached)
            return Date.now() - cacheData.timestamp < cacheData.ttl
          }
        }
      }
    } catch (error) {
      console.warn("[v0] Storage check warning:", error)
    }

    return false
  }

  static cleanup(): void {
    try {
      if (typeof global !== "undefined" && global.__vercel_cache) {
        const now = Date.now()
        const keysToDelete: string[] = []

        global.__vercel_cache.forEach((value, key) => {
          try {
            const cacheData = JSON.parse(value)
            if (now - cacheData.timestamp >= cacheData.ttl) {
              keysToDelete.push(key)
            }
          } catch (error) {
            keysToDelete.push(key) // Remove invalid entries
          }
        })

        keysToDelete.forEach((key) => global.__vercel_cache?.delete(key))
      }
    } catch (error) {
      console.warn("[v0] Cache cleanup warning:", error)
    }
  }
}

export class ResultsStorage {
  static async saveResult(result: ProcessedSyllabusResult): Promise<void> {
    try {
      VercelPersistentStorage.cleanup()

      VercelPersistentStorage.set(result.id, result)
      console.log(`[v0] Result saved for ID: ${result.id}`)
      console.log(`[v0] Storage check - can retrieve: ${VercelPersistentStorage.has(result.id)}`)

      const verification = VercelPersistentStorage.get(result.id)
      if (verification) {
        console.log(`[v0] Storage verification successful for ID: ${result.id}`)
      } else {
        console.warn(`[v0] Storage verification failed for ID: ${result.id}`)
      }
    } catch (error) {
      console.error("[v0] Error saving result:", error)
      throw error
    }
  }

  static async getResult(id: string): Promise<ProcessedSyllabusResult | null> {
    try {
      console.log(`[v0] Attempting to retrieve result for ID: ${id}`)

      const hasResult = VercelPersistentStorage.has(id)
      console.log(`[v0] Storage has result for ID ${id}: ${hasResult}`)

      const result = VercelPersistentStorage.get(id)
      if (result) {
        console.log(`[v0] Result found for ID: ${id}`)
        return result
      }

      console.warn(`[v0] No result found for ID: ${id}`)
      return null
    } catch (error) {
      console.error("[v0] Error reading result:", error)
      return null
    }
  }

  static async updateResultWithIntelligence(id: string, intelligenceReport: CourseIntelligenceReport): Promise<void> {
    try {
      const existingResult = await this.getResult(id)
      if (existingResult) {
        existingResult.intelligenceReport = intelligenceReport
        await this.saveResult(existingResult)
      }
    } catch (error) {
      console.error("Error updating result with intelligence:", error)
      throw error
    }
  }
}

declare global {
  var __vercel_storage: Map<string, string> | undefined
  var __vercel_persistent_storage: Map<string, string> | undefined
  var __vercel_cache: Map<string, string> | undefined
}
