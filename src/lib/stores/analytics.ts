import { writable } from "svelte/store"
import type { Commit, Contributor } from "$lib/types"

export interface CommitMetrics {
  totalCommits: number
  averageCommitsPerDay: number
  averageCommitsPerWeek: number
  peakCommitDay: string
  peakCommitHour: number
  commitVelocity: number // commits per day trend
  codeChurnRate: number // additions + deletions per commit
}

export interface ContributorMetrics {
  topContributor: Contributor | null
  averageCommitsPerContributor: number
  contributorGrowth: number
  activeContributors: number
  inactiveContributors: number
}

export interface RepositoryMetrics {
  commitMetrics: CommitMetrics
  contributorMetrics: ContributorMetrics
  codeQualityScore: number // 0-100
  healthScore: number // 0-100
}

export function calculateCommitMetrics(commits: Commit[]): CommitMetrics {
  if (commits.length === 0) {
    return {
      totalCommits: 0,
      averageCommitsPerDay: 0,
      averageCommitsPerWeek: 0,
      peakCommitDay: "N/A",
      peakCommitHour: 0,
      commitVelocity: 0,
      codeChurnRate: 0,
    }
  }

  const dates = commits.map((c) => new Date(c.date))
  const dayOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const dayCount = new Map<string, number>()
  const hourCount = new Map<number, number>()

  dates.forEach((date) => {
    const day = dayOfWeek[date.getDay()]
    const hour = date.getHours()
    dayCount.set(day, (dayCount.get(day) || 0) + 1)
    hourCount.set(hour, (hourCount.get(hour) || 0) + 1)
  })

  const peakDay = Array.from(dayCount.entries()).sort((a, b) => b[1] - a[1])[0]
  const peakHour = Array.from(hourCount.entries()).sort((a, b) => b[1] - a[1])[0]

  const firstDate = new Date(Math.min(...dates.map((d) => d.getTime())))
  const lastDate = new Date(Math.max(...dates.map((d) => d.getTime())))
  const daysDiff = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)

  const totalAdditions = commits.reduce((sum, c) => sum + c.additions, 0)
  const totalDeletions = commits.reduce((sum, c) => sum + c.deletions, 0)
  const codeChurn = (totalAdditions + totalDeletions) / commits.length

  return {
    totalCommits: commits.length,
    averageCommitsPerDay: daysDiff > 0 ? commits.length / daysDiff : 0,
    averageCommitsPerWeek: daysDiff > 0 ? (commits.length / daysDiff) * 7 : 0,
    peakCommitDay: peakDay?.[0] || "N/A",
    peakCommitHour: peakHour?.[0] || 0,
    commitVelocity: daysDiff > 0 ? commits.length / daysDiff : 0,
    codeChurnRate: codeChurn,
  }
}

export function calculateContributorMetrics(contributors: Contributor[]): ContributorMetrics {
  if (contributors.length === 0) {
    return {
      topContributor: null,
      averageCommitsPerContributor: 0,
      contributorGrowth: 0,
      activeContributors: 0,
      inactiveContributors: 0,
    }
  }

  const totalCommits = contributors.reduce((sum, c) => sum + c.commits, 0)
  const topContributor = contributors.reduce((max, c) => (c.commits > max.commits ? c : max))
  const activeThreshold = (totalCommits / contributors.length) * 0.5
  const activeCount = contributors.filter((c) => c.commits >= activeThreshold).length

  return {
    topContributor,
    averageCommitsPerContributor: totalCommits / contributors.length,
    contributorGrowth: contributors.length,
    activeContributors: activeCount,
    inactiveContributors: contributors.length - activeCount,
  }
}

export function calculateHealthScore(commits: Commit[], contributors: Contributor[]): number {
  let score = 50 // base score

  // Commit frequency bonus
  const commitMetrics = calculateCommitMetrics(commits)
  if (commitMetrics.averageCommitsPerDay > 5) score += 20
  else if (commitMetrics.averageCommitsPerDay > 1) score += 10

  // Contributor diversity bonus
  if (contributors.length > 10) score += 15
  else if (contributors.length > 5) score += 10

  // Code churn balance
  if (commitMetrics.codeChurnRate > 50 && commitMetrics.codeChurnRate < 500) score += 15

  return Math.min(100, score)
}

export const analyticsStore = writable<RepositoryMetrics | null>(null)

export function updateAnalytics(commits: Commit[], contributors: Contributor[]) {
  const commitMetrics = calculateCommitMetrics(commits)
  const contributorMetrics = calculateContributorMetrics(contributors)
  const healthScore = calculateHealthScore(commits, contributors)
  const codeQualityScore = Math.min(100, 50 + contributors.length * 2 + commitMetrics.averageCommitsPerDay * 5)

  analyticsStore.set({
    commitMetrics,
    contributorMetrics,
    codeQualityScore: Math.min(100, codeQualityScore),
    healthScore,
  })
}
