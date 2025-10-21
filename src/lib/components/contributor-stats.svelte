<script lang="ts">
	import type { Contributor } from '$lib/types';

	interface Props {
		contributors: Contributor[];
	}

	let { contributors } = $props();
	let sortBy = $state<'commits' | 'additions' | 'deletions'>('commits');
	let selectedContributorEmail = $state<string | null>(null);

	const sortedContributors = $derived.by(() => {
		const sorted = [...contributors];
		switch (sortBy) {
			case 'additions':
				return sorted.sort((a, b) => b.additions - a.additions);
			case 'deletions':
				return sorted.sort((a, b) => b.deletions - a.deletions);
			case 'commits':
			default:
				return sorted.sort((a, b) => b.commits - a.commits);
		}
	});
	const topContributor = $derived.by(() => sortedContributors[0]);
</script>

<div class="space-y-8">
		{#if topContributor}
			<div>
				<h3 class="text-lg font-semibold text-foreground mb-4">Top Contributor</h3>
				<div
					class="bg-gradient-to-tr from-card to-primary/10 rounded-lg p-6 border border-primary/30 shadow-lg flex items-center justify-between gap-6"
				>
					<div>
						<p class="text-2xl font-bold text-foreground">{topContributor.name}</p>
						<p class="text-sm text-muted-foreground">{topContributor.email}</p>
					</div>
					<div class="text-right flex-shrink-0">
						<p class="text-4xl font-bold text-primary">{topContributor.commits.toLocaleString()}</p>
						<p class="text-sm text-muted-foreground">commits</p>
					</div>
				</div>
			</div>
	{/if}

	<div>
		<div class="flex items-center justify-between mb-4">
			<h3 class="text-lg font-semibold text-foreground">All Contributors ({contributors.length})</h3>
			<div class="flex gap-1 bg-muted p-1 rounded-md border border-border">
				<button
					onclick={() => (sortBy = 'commits')}
					class="px-3 py-1 rounded text-xs font-semibold transition-colors {sortBy === 'commits'
						? 'bg-primary text-primary-foreground'
						: 'text-muted-foreground hover:bg-secondary'}"
				>
					Commits
				</button>
				<button
					onclick={() => (sortBy = 'additions')}
					class="px-3 py-1 rounded text-xs font-semibold transition-colors {sortBy === 'additions'
						? 'bg-primary text-primary-foreground'
						: 'text-muted-foreground hover:bg-secondary'}"
				>
					Additions
				</button>
				<button
					onclick={() => (sortBy = 'deletions')}
					class="px-3 py-1 rounded text-xs font-semibold transition-colors {sortBy === 'deletions'
						? 'bg-primary text-primary-foreground'
						: 'text-muted-foreground hover:bg-secondary'}"
				>
					Deletions
				</button>
			</div>
		</div>

		{#if contributors.length > 0}
			<div class="space-y-2">
				<div class="grid grid-cols-12 gap-4 px-4 text-xs font-semibold text-muted-foreground uppercase">
					<div class="col-span-5">Contributor</div>
					<div class="col-span-2 text-right">Commits</div>
					<div class="col-span-5 text-center">Code Changes (Additions / Deletions)</div>
				</div>

				{#each sortedContributors.slice(0, 50) as contributor (contributor.email)}
                    {@const total = contributor.additions + contributor.deletions}
                    {@const additionPercent = total > 0 ? (contributor.additions / total) * 100 : 50}
					<div
						class="grid grid-cols-12 gap-4 items-center bg-card/50 hover:bg-muted/50 p-4 rounded-lg transition-colors border border-border hover:border-primary/50"
					>
						<div class="col-span-5 min-w-0">
							<p class="text-foreground font-medium truncate">{contributor.name}</p>
							<p class="text-xs text-muted-foreground truncate">{contributor.email}</p>
						</div>
						<div class="col-span-2 text-right">
							<p class="font-semibold text-lg text-primary">{contributor.commits.toLocaleString()}</p>
						</div>
						<div class="col-span-5 flex items-center justify-end gap-4">
							<div class="flex text-sm text-right flex-shrink-0 w-28">
								<span class="text-green-500 font-mono flex-1">+{contributor.additions.toLocaleString()}</span>
								<span class="text-muted-foreground mx-1">/</span>
								<span class="text-red-500 font-mono flex-1">-{contributor.deletions.toLocaleString()}</span>
							</div>
							<div class="w-full bg-secondary rounded-full h-2 flex overflow-hidden">
								<div class="bg-green-500" style="width: {additionPercent}%"></div>
								<div class="bg-red-500" style="width: {100 - additionPercent}%"></div>
							</div>
						</div>
					</div>
				{/each}
			</div>
			{#if contributors.length > 50}
				<p class="text-center text-sm text-muted-foreground mt-4">Showing top 50 of {contributors.length} contributors</p>
			{/if}
		{:else}
			<div class="text-center py-16 text-muted-foreground">
				
				<p class="mt-4 font-semibold">No Contributor Data</p>
				<p class="text-sm">Could not find any contributors in this repository's history.</p>
			</div>
		{/if}
	</div>
</div>