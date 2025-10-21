<script lang="ts">
	import CommitGraph from './commit-graph.svelte';
	import InteractiveGraph from './interactive-graph.svelte';
	import ContributorStats from './contributor-stats.svelte';
	import RepositoryStats from './repository-stats.svelte';
	import FileChanges from './file-changes.svelte';
	import BranchAnalysis from './branch-analysis.svelte';
	import AdvancedSearch from './advanced-search.svelte';
	import AnalyticsDashboard from './analytics-dashboard.svelte';
	import ExportData from './export-data.svelte';
	import ComparisonView from './comparison-view.svelte';
	import { filters, filterCommits, sortCommits } from '$lib/stores/filters';
	import type { RepositoryData } from '$lib/types';

	interface Props {
		data: RepositoryData;
	}

	let { data } = $props();
	let activeTab = $state('stats');
	
	const filteredAndSortedCommits = $derived.by(() => {
		let result = filterCommits(data.commits, $filters);
		result = sortCommits(result, $filters);
		return result;
	});

	const tabs = [
		{ id: 'stats', label: 'Overview', icon: 'M9 17v-2a4 4 0 00-4-4H3V9h2a4 4 0 004-4V3l7 7-7 7z' },
		{ id: 'analytics', label: 'Analytics', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
		{ id: 'interactive', label: 'Graph', icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a1 1 0 011-1h2l1.257-1.257A6 6 0 0115 7z' },
		{ id: 'timeline', label: 'Timeline', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
		{ id: 'files', label: 'Files', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
		{ id: 'branches', label: 'Branches', icon: 'M10 21h7a2 2 0 002-2V5a2 2 0 00-2-2h-7a2 2 0 00-2 2v14a2 2 0 002 2zM10 11h2v2h-2v-2zm0-4h2v2h-2V7z' },
		{ id: 'contributors', label: 'Contributors', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
		{ id: 'comparison', label: 'Comparison', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
		{ id: 'export', label: 'Export', icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4' }
	];
</script>

<div class="space-y-8">
	<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 flex items-center gap-4 animate-slideUp">
		<div class="bg-gradient-to-tr from-primary to-accent p-3 rounded-lg shadow-md">
			<svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
			  <path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
			</svg>
		</div>
		<div class="flex-1 min-w-0">
			<h2 class="text-2xl font-bold truncate text-foreground">{data.name}</h2>
			{#if data.description}
				<p class="text-sm text-muted-foreground mt-1 truncate">{data.description}</p>
			{/if}
			<div class="mt-2 flex items-center gap-3 flex-wrap">
				<a href={data.url} target="_blank" rel="noopener noreferrer" class="text-sm text-primary hover:underline break-all">
					Open on GitHub
				</a>
				{#if data.stars}
					<span class="text-sm text-muted-foreground">★ {data.stars.toLocaleString()}</span>
				{/if}
			</div>
		</div>
		<div class="flex-shrink-0 flex items-center gap-2 flex-wrap">
			<button
				class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth h-10 px-4 py-2"
				onclick={() => {
					const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
					const urlObj = URL.createObjectURL(blob);
					const a = document.createElement('a');
					a.href = urlObj;
					a.download = `${data.name || 'repository'}-analysis.json`;
					a.click();
					URL.revokeObjectURL(urlObj);
				}}
				aria-label="Download analysis as JSON"
			>
				Download JSON
			</button>
			<a href={data.url + '/archive/refs/heads/main.zip'} target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 px-4 py-2" aria-label="Download repository">
				Download Repo
			</a>
		</div>
	</div>

	<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 animate-slideUp">
		<AdvancedSearch commits={data.commits} />
	</div>

	<div class="border-b border-border flex items-center gap-2 overflow-x-auto">
		{#each tabs as tab}
			<button
				onclick={() => (activeTab = tab.id)}
				class="px-4 py-2 text-sm font-semibold flex items-center gap-2 transition-smooth whitespace-nowrap border-b-2 {activeTab === tab.id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'}"
				aria-selected={activeTab === tab.id}
				role="tab"
			>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
				  <path stroke-linecap="round" stroke-linejoin="round" d={tab.icon} />
				</svg>
				{tab.label}
			</button>
		{/each}
	</div>
	
	<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm">
		<div class="p-6">
			{#if activeTab === 'stats'}
				<RepositoryStats {data} />
			{:else if activeTab === 'analytics'}
				<AnalyticsDashboard commits={data.commits} contributors={data.contributors} />
			{:else if activeTab === 'interactive'}
				<InteractiveGraph commits={filteredAndSortedCommits} />
			{:else if activeTab === 'timeline'}
				<CommitGraph commits={filteredAndSortedCommits} />
			{:else if activeTab === 'files'}
				<FileChanges commits={filteredAndSortedCommits} />
			{:else if activeTab === 'branches'}
				<BranchAnalysis branches={data.branches} />
			{:else if activeTab === 'contributors'}
				<ContributorStats contributors={data.contributors} />
			{:else if activeTab === 'comparison'}
				<ComparisonView commits={data.commits} contributors={data.contributors} />
			{:else if activeTab === 'export'}
				<ExportData {data} />
			{/if}
		</div>
	</div>
</div>
