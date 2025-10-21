<script lang="ts">
	import type { Contributor } from '$lib/types';

	interface Props {
		contributors: Contributor[];
	}

	let { contributors } = $props();
	let sortBy = $state<'commits' | 'additions' | 'deletions'>('commits');
	let selectedContributorEmail = $state<string | null>(null); // <-- ADD THIS LINE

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
				<h3 class="text-xl font-bold text-white mb-4">Top Contributor</h3>
				<div
					class="bg-gradient-to-tr from-gray-700 via-gray-800 to-purple-900/50 rounded-lg p-6 border border-purple-500/30 shadow-lg flex items-center justify-between gap-6 animate-header-fade"
				>
					<div>
						<p class="text-2xl font-bold text-white">{topContributor.name}</p>
						<p class="text-sm text-gray-400">{topContributor.email}</p>
					</div>
					<div class="text-right flex-shrink-0">
						<p class="text-4xl font-bold text-purple-300">{topContributor.commits.toLocaleString()}</p>
						<p class="text-sm text-gray-400">commits</p>
					</div>
				</div>
			</div>
	{/if}

	<div>
		<div class="flex items-center justify-between mb-4">
			<h3 class="text-xl font-bold text-white">All Contributors ({contributors.length})</h3>
			<div class="flex gap-1 bg-gray-700/50 p-1 rounded-md border border-gray-600/50">
				<button
					onclick={() => (sortBy = 'commits')}
					class="px-3 py-1 rounded text-xs font-semibold transition-colors {sortBy === 'commits'
						? 'bg-blue-600 text-white'
						: 'text-gray-300 hover:bg-gray-600/50'}"
				>
					Commits
				</button>
				<button
					onclick={() => (sortBy = 'additions')}
					class="px-3 py-1 rounded text-xs font-semibold transition-colors {sortBy === 'additions'
						? 'bg-green-600 text-white'
						: 'text-gray-300 hover:bg-gray-600/50'}"
				>
					Additions
				</button>
				<button
					onclick={() => (sortBy = 'deletions')}
					class="px-3 py-1 rounded text-xs font-semibold transition-colors {sortBy === 'deletions'
						? 'bg-red-600 text-white'
						: 'text-gray-300 hover:bg-gray-600/50'}"
				>
					Deletions
				</button>
			</div>
		</div>

		{#if contributors.length > 0}
			<div class="space-y-2">
				<div class="grid grid-cols-12 gap-4 px-4 text-xs font-semibold text-gray-400 uppercase">
					<div class="col-span-5">Contributor</div>
					<div class="col-span-2 text-right">Commits</div>
					<div class="col-span-5 text-center">Code Changes (Additions / Deletions)</div>
				</div>

				{#each sortedContributors.slice(0, 50) as contributor (contributor.email)}
                    {@const total = contributor.additions + contributor.deletions}
                    {@const additionPercent = total > 0 ? (contributor.additions / total) * 100 : 50}
					<div
						class="grid grid-cols-12 gap-4 items-center bg-gray-700/30 hover:bg-gray-700/60 p-4 rounded-lg transition-colors border border-transparent hover:border-gray-600 contrib-row"
					>
						<div class="col-span-5 min-w-0">
							<p class="text-white font-medium truncate">{contributor.name}</p>
							<p class="text-xs text-gray-400 truncate">{contributor.email}</p>
						</div>
						<div class="col-span-2 text-right">
							<p class="font-semibold text-lg text-blue-300">{contributor.commits.toLocaleString()}</p>
						</div>
						<div class="col-span-5 flex items-center justify-end gap-4">
							<div class="flex text-sm text-right flex-shrink-0 w-28">
								<span class="text-green-400 font-mono flex-1">+{contributor.additions.toLocaleString()}</span>
								<span class="text-gray-500 mx-1">/</span>
								<span class="text-red-400 font-mono flex-1">-{contributor.deletions.toLocaleString()}</span>
							</div>
							<div class="w-full bg-gray-600 rounded-full h-2 flex overflow-hidden">
								<div class="bg-green-500" style="width: {additionPercent}%"></div>
								<div class="bg-red-500" style="width: {100 - additionPercent}%"></div>
							</div>
						</div>
					</div>
				{/each}
			</div>
			{#if contributors.length > 50}
				<p class="text-center text-sm text-gray-500 mt-4">Showing top 50 of {contributors.length} contributors</p>
			{/if}
		{:else}
			<div class="text-center py-16 text-gray-500">
				
				<p class="mt-4 font-semibold">No Contributor Data</p>
				<p class="text-sm">Could not find any contributors in this repository's history.</p>
			</div>
		{/if}
	</div>
</div>
