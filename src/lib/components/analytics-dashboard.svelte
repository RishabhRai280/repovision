<script lang="ts">
	import { analyticsStore, updateAnalytics } from '$lib/stores/analytics';
	import type { Commit, Contributor } from '$lib/types';
	import AnimatedStat from './animated-stat.svelte';
	import AnimatedList from './animated-list.svelte'; // Import AnimatedList
	interface Props {
		commits: Commit[];
		contributors: Contributor[];
	}

	let { commits, contributors } = $props();

	$effect(() => {
		updateAnalytics(commits, contributors);
	});
	const metrics = $derived($analyticsStore);
</script>

{#if metrics}
	<div class="space-y-6 animate-slideUp">
		<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
			<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 hover-lift">
				<div class="flex items-center justify-between mb-4">
					<h3 class="text-lg font-semibold text-foreground">Repository Health</h3>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<div class="relative w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
					<div class="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500" style="width: {metrics.healthScore}%"></div>
				</div>
				<p class="text-3xl font-bold text-primary">{metrics.healthScore}/100</p>
				<p class="text-sm text-muted-foreground mt-2">
					{#if metrics.healthScore >= 80}
						Excellent repository health
					{:else if metrics.healthScore >= 60}
						Good repository health
					{:else if metrics.healthScore >= 40}
						Fair 
						repository health
					{:else}
						Needs improvement
					{/if}
				</p>
			</div>

			<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 hover-lift">
				<div class="flex items-center justify-between mb-4">
					<h3 class="text-lg font-semibold text-foreground">Code Quality</h3>
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
					</svg>
				</div>
				<div class="relative w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
					<div class="h-full bg-gradient-to-r from-accent to-primary transition-all duration-500" style="width: {metrics.codeQualityScore}%"></div>
				</div>
				<p class="text-3xl font-bold text-accent">{metrics.codeQualityScore}/100</p>
				<p class="text-sm text-muted-foreground mt-2">Based on contributor diversity and activity</p>
			</div>
		</div>

		<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
			<h3 class="text-lg font-semibold text-foreground mb-4">Commit Metrics</h3>
			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
				<AnimatedStat label="Total Commits" value={metrics.commitMetrics.totalCommits} />
				<AnimatedStat label="Avg/Day" value={metrics.commitMetrics.averageCommitsPerDay.toFixed(1)} />
				<AnimatedStat label="Avg/Week" value={metrics.commitMetrics.averageCommitsPerWeek.toFixed(1)} />
				<AnimatedStat label="Peak Day" value={metrics.commitMetrics.peakCommitDay} />
				<AnimatedStat label="Peak Hour" value={`${metrics.commitMetrics.peakCommitHour}:00`} />
			</div>
		</div>

		<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
			<h3 class="text-lg font-semibold text-foreground mb-4">Contributor Metrics</h3>
			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
				<AnimatedStat label="Total Contributors" value={metrics.contributorMetrics.contributorGrowth} />
				<AnimatedStat label="Active Contributors" value={metrics.contributorMetrics.activeContributors} />
				<AnimatedStat label="Inactive Contributors" value={metrics.contributorMetrics.inactiveContributors} />
				<AnimatedStat label="Avg Commits/Contributor" value={metrics.contributorMetrics.averageCommitsPerContributor.toFixed(1)} />
				<AnimatedStat 
					label="Bus Factor (90%)" 
					value={metrics.contributorMetrics.busFactor}
					color={metrics.contributorMetrics.busFactor < 2 ? 'warning' : 'success'}
				/>
			</div>
		</div>

		{#if metrics.fileMetrics.fileTypeBreakdown.length > 0}
		<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
			<h3 class="text-lg font-semibold text-foreground mb-4">Top File Type Activity</h3>
			
			<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
				<AnimatedStat label="Files Tracked" value={metrics.fileMetrics.totalFiles} />

				<div class="md:col-span-2">
					<AnimatedList 
						items={metrics.fileMetrics.fileTypeBreakdown.map(stat => ({
							id: stat.extension,
							label: `*.${stat.extension.toUpperCase()}`,
							value: `${stat.count.toLocaleString()} changes`,
							icon: '📄'
						}))}
					/>
					<p class="text-xs text-muted-foreground mt-2">Showing top 10 file types by change count.</p>
				</div>
			</div>
		</div>
		{/if}
		<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6">
			<h3 class="text-lg font-semibold text-foreground mb-4">Code Churn Analysis</h3>
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
				<div class="p-4 bg-muted rounded-lg">
					<p class="text-sm text-muted-foreground mb-2">Average Code Churn per Commit</p>
					<p class="text-2xl font-bold text-primary">{metrics.commitMetrics.codeChurnRate.toFixed(0)}</p>
					<p class="text-xs text-muted-foreground mt-1">lines changed per commit</p>
				</div>
				<div class="p-4 bg-muted rounded-lg">
					<p class="text-sm text-muted-foreground mb-2">Commit Velocity</p>
					<p class="text-2xl font-bold text-accent">{metrics.commitMetrics.commitVelocity.toFixed(2)}</p>
					<p class="text-xs text-muted-foreground mt-1">commits per day</p>
				</div>
			</div>
		</div>
	</div>
{/if}