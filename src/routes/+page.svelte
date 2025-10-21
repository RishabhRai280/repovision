<script lang="ts">
	import RepositoryInput from '$lib/components/repository-input.svelte';
	import VisualizationDashboard from '$lib/components/visualization-dashboard.svelte';
	import ProgressIndicator from '$lib/components/progress-indicator.svelte';
	import type { RepositoryData } from '$lib/types';
	import type { Job } from '$lib/server/jobs';
	import { theme, toggleTheme } from '$lib/theme';

	let repositoryData: RepositoryData | null = $state(null);
	let isLoading = $state(false);
	let error: string | null = $state(null);
	let fromCache = $state(false);

	// New state for async jobs
	let jobId: string | null = $state(null);
	let progress = $state(0);
	let stage = $state('Initializing...');
	let pollingInterval: ReturnType<typeof setInterval> | undefined;

	async function pollJobStatus() {
		if (!jobId) return;

		try {
			const response = await fetch(`/api/status/${jobId}`);
			if (!response.ok) {
				throw new Error('Failed to get job status');
			}
			const job: Job = await response.json();

			progress = job.progress || 0;
			stage = job.stage || 'Processing...';

			if (job.status === 'complete') {
				clearInterval(pollingInterval);
				repositoryData = job.result || null;
				isLoading = false;
				jobId = null;
			} else if (job.status === 'error') {
				clearInterval(pollingInterval);
				error = job.error || 'An unknown error occurred during analysis.';
				isLoading = false;
				jobId = null;
			}
		} catch (err) {
			clearInterval(pollingInterval);
			error = err instanceof Error ? err.message : 'Failed to poll job status.';
			isLoading = false;
		}
	}

	async function handleAnalyze(event: CustomEvent<string>) {
		const url = event.detail;
		isLoading = true;
		error = null;
		repositoryData = null;
		progress = 0;
		stage = 'Submitting...';
		try {
			const response = await fetch('/api/analyze', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ url })
			});
			if (!response.ok) {
				const errorData = await response.json();
				throw new Error(errorData.error || 'Failed to start analysis');
			}

			const result = await response.json();
			if (result.fromCache) {
				// Handle cached data directly
				repositoryData = result.data;
				fromCache = true;
				isLoading = false;
			} else if (result.jobId) {
				// Start polling for job-based analysis
				jobId = result.jobId;
				fromCache = false;
				pollingInterval = setInterval(pollJobStatus, 2000); // Poll every 2 seconds
			}
		} catch (err) {
			error = err instanceof Error ? err.message : 'An error occurred';
			isLoading = false;
		}
	}

	function handleReset() {
		repositoryData = null;
		error = null;
		fromCache = false;
		isLoading = false;
		jobId = null;
		clearInterval(pollingInterval);
	}
</script>

<header
	class="sticky top-0 z-50 w-full border-b border-slate-700/40 bg-slate-900/95 backdrop-blur"
>
	<div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
		<a href="/" class="flex items-center gap-3 group">
			<svg
				class="w-8 h-8 text-blue-500 group-hover:text-blue-400 transition-colors"
				fill="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					d="M12 0c-6-626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v 3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
				/>
			</svg>
			<h1 class="text-xl font-bold text-gray-50 group-hover:text-white transition-colors">
				RepoVision
			</h1>
		</a>
		<button
			onclick={toggleTheme}
			class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-slate-700 text-slate-200 hover:bg-slate-600 h-10 px-3"
			aria-label="Toggle theme"
		>
			{#if $theme === 'dark'}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
					/>
				</svg>
			{:else}
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
					/>
				</svg>
			{/if}
		</button>
	</div>
</header>

<main class="max-w-7xl mx-auto px-6 py-12">
	{#if !repositoryData && !isLoading}
		<section class="text-center py-16 lg:py-24 relative overflow-hidden">
			<div
				class="absolute top-0 -left-4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"
			></div>
			<div
				class="absolute top-0 -right-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"
			></div>
			<div
				class="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"
			></div>

			<div class="relative z-10">
				<h2
					class="text-5xl lg:text-6xl font-extrabold mb-4 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500"
				>
					Uncover Your Code's Story
				</h2>
				<p class="text-xl lg:text-2xl text-slate-400 mb-8 max-w-3xl mx-auto">
					Visualize Git repository history, contributors, and file changes with stunning
					interactive graphs.
				</p>

				<div class="max-w-3xl mx-auto">
					<RepositoryInput onanalyze={handleAnalyze} />
				</div>
				<p class="text-sm text-slate-500 mt-4">
					<span class="font-semibold text-slate-400">Example:</span>
					<code class="bg-slate-700/50 text-slate-400 px-2 py-1 rounded-md">
						https://github.com/sveltejs/svelte
					</code>
				</p>
			</div>
		</section>

		<section class="py-16 lg:py-24 mt-12">
			<h3 class="text-4xl font-bold text-center mb-12">Features That Illuminate</h3>
			<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
				<div
					class="rounded-lg border border-slate-700/60 bg-slate-800/60 text-slate-200 shadow-sm p-6 hover:-translate-y-2 transition-transform duration-300 group"
				>
					<div class="text-blue-500 mb-4 group-hover:scale-110 transition-transform duration-300">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-10 w-10 mx-auto"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2a1 1 0 011-1h2l1.257-1.257A6 6 0 0115 7z"
							/>
						</svg>
					</div>
					<h4 class="text-xl font-semibold text-center mb-2">Interactive Commit Graph</h4>
					<p class="text-slate-400 text-center">
						Explore commit history, branches, and merges visually.
					</p>
				</div>
				<div
					class="rounded-lg border border-slate-700/60 bg-slate-800/60 text-slate-200 shadow-sm p-6 hover:-translate-y-2 transition-transform duration-300 group"
				>
					<div
						class="text-purple-500 mb-4 group-hover:scale-110 transition-transform duration-300"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-10 w-10 mx-auto"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
							/>
						</svg>
					</div>
					<h4 class="text-xl font-semibold text-center mb-2">Contributor Insights</h4>
					<p class="text-slate-400 text-center">
						See who's driving the project with detailed statistics.
					</p>
				</div>
				<div
					class="rounded-lg border border-slate-700/60 bg-slate-800/60 text-slate-200 shadow-sm p-6 hover:-translate-y-2 transition-transform duration-300 group"
				>
					<div
						class="text-pink-500 mb-4 group-hover:scale-110 transition-transform duration-300"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-10 w-10 mx-auto"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
							/>
						</svg>
					</div>
					<h4 class="text-xl font-semibold text-center mb-2">File Change Analysis</h4>
					<p class="text-slate-400 text-center">
						Understand where and how the codebase evolves.
					</p>
				</div>
			</div>
		</section>
	{:else if isLoading}
		<div
			class="max-w-2xl mx-auto rounded-lg border border-slate-700/60 bg-slate-800/60 text-slate-200 shadow-sm p-8 animate-fadeIn"
		>
			<ProgressIndicator {progress} {stage} />
		</div>
	{:else if repositoryData}
		<div class="animate-fadeIn">
			<div class="mb-6 flex items-center justify-between">
				<button
					onclick={handleReset}
					class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-slate-700 text-slate-200 hover:bg-slate-600 h-10 px-4 py-2 gap-2"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-5 w-5"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						stroke-width="2"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M10 19l-7-7m0 0l7-7m-7 7h18"
						/>
					</svg>
					Back to Search
				</button>
				{#if fromCache}
					<div
						class="px-3 py-2 bg-green-900/20 border border-green-700/50 text-green-300 rounded-md text-sm flex items-center gap-2"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M4 4v5h.582m15.356 2A8.001 8.001 0 004 11V9m5 0V7a2 2 0 012-2h2a2 2 0 012 2v2m-3 0h3m-3 0a2 2 0 01-2 2H9m13-2a8.001 8.001 0 00-15.356-2H4"
							/>
						</svg>
						Loaded from cache
					</div>
				{/if}
			</div>
			<VisualizationDashboard data={repositoryData} />
		</div>
	{/if}
</main>