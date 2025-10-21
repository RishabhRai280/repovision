import { writable } from "svelte/store"
import type { Commit, Contributor } from "$lib/types"

export interface FilterState {
  searchQuery: string
  dateRange: {
    start: string | null
    end: string | null
  }
  contributorFilter: string[]
  commitTypeFilter: string[]
  sortBy: "date" | "commits" | "additions" | "deletions" | "name"
  sortOrder: "asc" | "desc"
  minCommits: number
  maxCommits: number
}

const defaultFilters: FilterState = {
  searchQuery: "",
  dateRange: { start: null, end: null },
  contributorFilter: [],
  commitTypeFilter: [],
  sortBy: "date",
  sortOrder: "desc",
  minCommits: 0,
  maxCommits: Number.POSITIVE_INFINITY,
}

export const filters = writable<FilterState>(defaultFilters)

export function resetFilters() {
  filters.set(defaultFilters)
}

export function updateFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
  filters.update((f) => ({ ...f, [key]: value }))
}

export function filterCommits(commits: Commit[], filterState: FilterState): Commit[] {
  return commits.filter((commit) => {
    // Search query filter
    if (filterState.searchQuery) {
      const query = filterState.searchQuery.toLowerCase()
      const matchesMessage = commit.message.toLowerCase().includes(query)
      const matchesAuthor = commit.author.toLowerCase().includes(query)
      const matchesHash = commit.hash.toLowerCase().includes(query)
      if (!matchesMessage && !matchesAuthor && !matchesHash) return false
    }

    // Date range filter
    if (filterState.dateRange.start || filterState.dateRange.end) {
      const commitDate = new Date(commit.date)
      if (filterState.dateRange.start) {
        const startDate = new Date(filterState.dateRange.start)
        if (commitDate < startDate) return false
      }
      if (filterState.dateRange.end) {
        const endDate = new Date(filterState.dateRange.end)
        if (commitDate > endDate) return false
      }
    }

    // Contributor filter
    if (filterState.contributorFilter.length > 0) {
      if (!filterState.contributorFilter.includes(commit.author)) return false
    }

    // Commit count filter
    if (commit.filesChanged < filterState.minCommits || commit.filesChanged > filterState.maxCommits) {
      return false
    }

    return true
  })
}

export function sortCommits(commits: Commit[], filterState: FilterState): Commit[] {
  const sorted = [...commits]
  const multiplier = filterState.sortOrder === "asc" ? 1 : -1

  sorted.sort((a, b) => {
    switch (filterState.sortBy) {
      case "date":
        return multiplier * (new Date(b.date).getTime() - new Date(a.date).getTime())
      case "commits":
        return multiplier * (b.filesChanged - a.filesChanged)
      case "additions":
        return multiplier * (b.additions - a.additions)
      case "deletions":
        return multiplier * (b.deletions - a.deletions)
      case "name":
        return multiplier * a.author.localeCompare(b.author)
      default:
        return 0
    }
  })

  return sorted
}

export function filterContributors(contributors: Contributor[], searchQuery: string): Contributor[] {
  if (!searchQuery) return contributors
  const query = searchQuery.toLowerCase()
  return contributors.filter((c) => c.name.toLowerCase().includes(query) || c.email.toLowerCase().includes(query))
}
