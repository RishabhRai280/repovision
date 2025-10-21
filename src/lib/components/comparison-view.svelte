<script lang="ts">
	import type { Commit, Contributor } from '$lib/types';
	import { calculateCommitMetrics, calculateContributorMetrics } from '$lib/stores/analytics';

	interface Props {
		commits: Commit[];
		contributors: Contributor[];
	}

	let { commits, contributors } = $props();
	let timeRange = $state<'week' | 'month' | 'quarter' | 'year'>('month');

	function getDateRange(range: string) {
		const now = new Date();
		const start = new Date();

		switch (range) {
			case 'week':
				start.setDate(now.getDate() - 7);
				break;
			case 'month':
				start.setMonth(now.getMonth() - 1);
				break;
			case 'quarter':
				start.setMonth(now.getMonth() - 3);
				break;
			case 'year':
				start.setFullYear(now.getFullYear() - 1);
				break;
		}

		return { start, end: now };
	}

	const filteredCommits = $derived.by(() => {
		const { start, end } = getDateRange(timeRange);
		return commits.filter(c => {
			const date = new Date(c.date);
			return date >= start && date <= end;
		});
	});

	const metrics = $derived.by(() => {
		return calculateCommitMetrics(filteredCommits);
	});
</script>

<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 animate-slideUp">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold text-foreground">Period Comparison</h3>
		<div class="flex gap-2">
			{#each ['week', 'month', 'quarter', 'year'] as range}
				<button
					onclick={() => (timeRange = range)}
					class="px-3 py-1 rounded-lg text-sm font-medium transition-smooth {timeRange === range
						? 'bg-primary text-primary-foreground'
						: 'bg-muted text-muted-foreground hover:bg-muted/80'}"
				>
					{range.charAt(0).toUpperCase() + range.slice(1)}
				</button>
			{/each}
		</div>
	</div>

	<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
		<div class="p-4 bg-muted rounded-lg">
			<p class="text-xs text-muted-foreground mb-1">Commits</p>
			<p class="text-2xl font-bold text-primary">{metrics.totalCommits}</p>
		</div>
		<div class="p-4 bg-muted rounded-lg">
			<p class="text-xs text-muted-foreground mb-1">Avg/Day</p>
			<p class="text-2xl font-bold text-accent">{metrics.averageCommitsPerDay.toFixed(1)}</p>
		</div>
		<div class="p-4 bg-muted rounded-lg">
			<p class="text-xs text-muted-foreground mb-1">Peak Day</p>
			<p class="text-2xl font-bold text-foreground">{metrics.peakCommitDay}</p>
		</div>
		<div class="p-4 bg-muted rounded-lg">
			<p class="text-xs text-muted-foreground mb-1">Code Churn</p>
			<p class="text-2xl font-bold text-foreground">{metrics.codeChurnRate.toFixed(0)}</p>
		</div>
	</div>
</div>
