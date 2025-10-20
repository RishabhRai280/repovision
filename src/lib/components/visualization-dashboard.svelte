<script lang="ts">
	import CommitGraph from './commit-graph.svelte';
	import InteractiveGraph from './interactive-graph.svelte';
	import ContributorStats from './contributor-stats.svelte';
	import RepositoryStats from './repository-stats.svelte';
	import FileChanges from './file-changes.svelte';
	import BranchAnalysis from './branch-analysis.svelte';
	import type { RepositoryData } from '$lib/types';

	interface Props {
		data: RepositoryData;
	}

	let { data } = $props();
	let activeTab = $state<'stats' | 'interactive' | 'timeline' | 'files' | 'branches' | 'contributors'>(
		'stats'
	);

	const tabs = [
		{ id: 'stats', label: 'Overview', icon: 'M9 17v-2a4 4 0 00-4-4H3V9h2a4 4 0 004-4V3l7 7-7 7z' },
		{ id: 'interactive', label: 'Graph', icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a1 1 0 011-1h2l1.257-1.257A6 6 0 0115 7z' },
		{ id: 'timeline', label: 'Timeline', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
		{ id: 'files', label: 'Files', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
		{ id: 'branches', label: 'Branches', icon: 'M10 21h7a2 2 0 002-2V5a2 2 0 00-2-2h-7a2 2 0 00-2 2v14a2 2 0 002 2zM10 11h2v2h-2v-2zm0-4h2v2h-2V7z' },
		{ id: 'contributors', label: 'Contributors', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' }
	];
</script>

<div class="space-y-8">
	<div class="gh-card p-6 flex items-center gap-4">
		<div class="bg-gradient-to-tr from-blue-600 to-purple-600 p-3 rounded-lg shadow-md">
			<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
			  <path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
			</svg>
		</div>
		<div class="flex-1 min-w-0">
			<h2 class="text-2xl font-bold truncate">{data.name}</h2>
			{#if data.description}
				<p class="text-sm text-[hsl(var(--muted-foreground))] mt-1 truncate">{data.description}</p>
			{/if}
			<div class="mt-2 flex items-center gap-3">
				<a href={data.url} target="_blank" rel="noopener noreferrer" class="text-sm text-blue-400 hover:underline break-all">
					Open on GitHub
				</a>
				{#if data.stars}
					<span class="text-sm text-yellow-400">★ {data.stars.toLocaleString()}</span>
				{/if}
				{#if data.license}
					<span class="text-sm text-[hsl(var(--muted-foreground))]">· {data.license}</span>
				{/if}
			</div>
		</div>
		<div class="flex-shrink-0 flex items-center gap-2">
			<button
				onclick={() => {
					const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
					const urlObj = URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = urlObj;
					a.download = `${data.name || 'repository'}-analysis.json`;
					document.body.appendChild(a);
					a.click();
					a.remove();
					URL.revokeObjectURL(urlObj);
				}}
				class="gh-button gh-button-primary"
			>
				Download JSON
			</button>
			<a href={data.url + '/archive/refs/heads/main.zip'} target="_blank" rel="noopener noreferrer" class="gh-button gh-button-secondary">
				Download Repo
			</a>
		</div>
	</div>

	<div class="border-b border-[hsl(var(--border))] flex items-center gap-2 overflow-x-auto">
		{#each tabs as tab}
			<button
				onclick={() => (activeTab = tab.id)}
				class="px-4 py-2 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap border-b-2
				{activeTab === tab.id
					? 'border-blue-500 text-[hsl(var(--foreground))]'
					: 'border-transparent text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--border))] hover:text-[hsl(var(--foreground))]'}"
			>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
				  <path stroke-linecap="round" stroke-linejoin="round" d={tab.icon} />
				</svg>
				{tab.label}
			</button>
		{/each}
	</div>
	
	<div class="gh-card">
		<div class="p-6">
			{#if activeTab === 'stats'}
				<RepositoryStats {data} />
			{:else if activeTab === 'interactive'}
				<InteractiveGraph commits={data.commits} />
			{:else if activeTab === 'timeline'}
				<CommitGraph commits={data.commits} />
			{:else if activeTab === 'files'}
				<FileChanges commits={data.commits} />
			{:else if activeTab === 'branches'}
				<BranchAnalysis branches={data.branches} />
			{:else if activeTab === 'contributors'}
				<ContributorStats contributors={data.contributors} />
			{/if}
		</div>
	</div>
</div>