<script lang="ts">
	// --- Component Imports ---
	import AdvancedSearch from './advanced-search.svelte';
	import AnalyticsDashboard from './analytics-dashboard.svelte';
	import BranchAnalysis from './branch-analysis.svelte';
	import CommitGraph from './commit-graph.svelte';
	import ComparisonView from './comparison-view.svelte';
	import ContributorStats from './contributor-stats.svelte';
	import ExportData from './export-data.svelte';
	import FileChanges from './file-changes.svelte';
	import InteractiveGraph from './interactive-graph.svelte';
	import RepositoryStats from './repository-stats.svelte';

	// --- Logic & Stores ---
	import { filterCommits, filters, sortCommits } from '$lib/stores/filters';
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

	// --- Tab Configuration ---
	const tabs = [
		{ id: 'stats', label: 'Overview', icon: 'M4 6h16M4 12h16M4 18h16' },
		{ id: 'analytics', label: 'Analytics', icon: 'M3 17l6-6 4 4 8-8' },
		{ id: 'interactive', label: 'Graph', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
		{ id: 'timeline', label: 'Timeline', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
		{ id: 'files', label: 'Files', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
		// --- UPDATED BRANCHES ICON ---
		{
			id: 'branches',
			label: 'Branches',
			// This path is a direct conversion of the SVG you provided
			icon: 'M112 96a48 48 0 1096 0 48 48 0 10-96 0zm0 320a48 48 0 1096 0 48 48 0 10-96 0zM160 368V144m192-32a48 48 0 100 96 48 48 0 100-96zm0 48c0 128-192 48-192 160',
			// These properties ensure it renders correctly
			viewBox: '0 0 512 512',
			strokeWidth: 32
		},
		{ id: 'contributors', label: 'Contributors', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
		{ id: 'comparison', label: 'Comparison', icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4' },
		{ id: 'export', label: 'Export', icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4' }
	];

	function downloadJson() {
		const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${data.name || 'repository'}-analysis.json`;
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<style>
	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	.animate-slideUp {
		animation: slideUp 0.5s ease-out both;
	}
</style>

<div class="space-y-8">
	<!-- Repo Header -->
	<div class="animate-slideUp rounded-lg border border-border bg-card p-6 text-card-foreground shadow-sm flex flex-wrap items-center gap-4">
		<div class="flex h-14 w-14 items-center justify-center rounded-lg bg-gradient-to-tr from-primary to-accent p-3 shadow-md">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-8 w-8 text-white"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
				/>
			</svg>
		</div>

		<div class="min-w-0 flex-1">
			<h2 class="truncate text-2xl font-bold text-foreground">{data.name}</h2>
			{#if data.description}
				<p class="mt-1 truncate text-sm text-muted-foreground">{data.description}</p>
			{/if}
			<div class="mt-2 flex flex-wrap items-center gap-3">
				<a
					href={data.url}
					target="_blank"
					rel="noopener noreferrer"
					class="break-all text-sm text-primary hover:underline"
				>
					Open on GitHub
				</a>
				{#if data.stars}
					<span class="text-sm text-muted-foreground">★ {data.stars.toLocaleString()}</span>
				{/if}
			</div>
		</div>

		<div class="flex flex-shrink-0 flex-wrap items-center gap-2">
			<button
				class="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-ring disabled:pointer-events-none disabled:opacity-50"
				onclick={downloadJson}
				aria-label="Download analysis as JSON"
			>
				Download JSON
			</button>
			<a
				href={data.url + '/archive/refs/heads/main.zip'}
				target="_blank"
				rel="noopener noreferrer"
				class="inline-flex h-10 items-center justify-center rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-muted focus-ring disabled:pointer-events-none disabled:opacity-50"
				aria-label="Download repository"
			>
				Download Repo
			</a>
		</div>
	</div>

	<!-- Advanced Search -->
	<div class="animate-slideUp rounded-lg border border-border bg-card p-6 text-card-foreground shadow-sm">
		<AdvancedSearch commits={data.commits} />
	</div>

	<!-- Tabs -->
	<div class="flex items-center gap-2 overflow-x-auto border-b border-border">
		{#each tabs as tab (tab.id)}
			<button
				onclick={() => (activeTab = tab.id)}
				class="flex flex-shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2 text-sm font-semibold transition-colors {activeTab ===
				tab.id
					? 'border-primary text-foreground'
					: 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'}"
				aria-selected={activeTab === tab.id}
				role="tab"
			>
				<!-- --- DYNAMIC SVG ELEMENT --- -->
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5"
					fill="none"
					stroke="currentColor"
					aria-hidden="true"
					viewBox={tab.viewBox || '0 0 24 24'}
					stroke-width={tab.strokeWidth || 2}
				>
					<path stroke-linecap="round" stroke-linejoin="round" d={tab.icon} />
				</svg>
				{tab.label}
			</button>
		{/each}
	</div>

	<!-- Tab Content -->
	<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm">
		<div class="p-6">
			{#key activeTab}
				<div class="animate-slideUp">
					{#if activeTab === 'stats'}
						<RepositoryStats {data} />
					{:else if activeTab === 'analytics'}
						<AnalyticsDashboard commits={data.commits} contributors={data.contributors} />
					{:else if activeTab === 'interactive'}
						<InteractiveGraph commits={filteredAndSortedCommits} branches={data.branches} />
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
			{/key}
		</div>
	</div>
</div>