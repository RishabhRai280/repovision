<script lang="ts">
	import RepositoryInput from '$lib/components/repository-input.svelte';
	import VisualizationDashboard from '$lib/components/visualization-dashboard.svelte';
	import ProgressIndicator from '$lib/components/progress-indicator.svelte';
	import ThemeSwitcher from '$lib/components/theme-switcher.svelte';
	import AccessibilityPanel from '$lib/components/accessibility-panel.svelte';
	import SettingsPanel from '$lib/components/settings-panel.svelte';
	import FavoritesPanel from '$lib/components/favorites-panel.svelte';
	import AutoRefreshToggle from '$lib/components/auto-refresh-toggle.svelte';
	import LiveStatusIndicator from '$lib/components/live-status-indicator.svelte';
	import type { RepositoryData } from '$lib/types';
	import type { Job } from '$lib/server/jobs';
	import { theme } from '$lib/theme';
	import { preferences } from '$lib/stores/preferences';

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
			error = err instanceof Error ?
				err.message : 'Failed to poll job status.';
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
				repositoryData = result.data;
				fromCache = true;
				isLoading = false;
			} else if (result.jobId) {
				jobId = result.jobId;
				fromCache = false;
				pollingInterval = setInterval(pollJobStatus, 2000);
			}
		} catch (err) {
			error = err instanceof Error ?
				err.message : 'An error occurred';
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

    // Helper to simulate button click via query selector
    function triggerComponentClick(selector: string) {
        const button = document.querySelector(selector) as HTMLButtonElement | null;
        if (button) {
            button.click();
        }
    }

	function handleKeyboardShortcuts(e: KeyboardEvent) {
        // Check for Cmd or Ctrl key press
        const isModifier = e.ctrlKey || e.metaKey;

		if (isModifier && e.key === 'k') {
			e.preventDefault();
			const input = document.getElementById('repo-url') as HTMLInputElement;
			input?.focus();
		} else if (isModifier && e.key === 't') {
			e.preventDefault();
			theme.toggleTheme();
		} 
        // --- NEW SHORTCUTS ---
        else if (isModifier && e.key === 's') {
            e.preventDefault();
            // Assuming the SettingsPanel button has aria-label="User settings" or similar unique selector
            triggerComponentClick('[aria-label="User settings"]');
        } else if (isModifier && e.key === 'a') {
            e.preventDefault();
            // Assuming the AccessibilityPanel button has aria-label="Accessibility settings" or similar unique selector
            triggerComponentClick('[aria-label="Accessibility settings"]');
        }
        // --- END NEW SHORTCUTS ---
	}

	function toggleFavorite() {
		if (repositoryData) {
			if ($preferences.favoriteRepositories.includes(repositoryData.url)) {
				preferences.removeFavoriteRepository(repositoryData.url);
			} else {
				preferences.addFavoriteRepository(repositoryData.url);
			}
		}
	}

	const isFavorite = $derived(
		repositoryData ? $preferences.favoriteRepositories.includes(repositoryData.url) : false
	);
</script>

<svelte:window onkeydown={handleKeyboardShortcuts} />

<header
	class="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm transition-colors"
>
	<div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
		<div class="flex items-center justify-between gap-2 sm:gap-4">
			<a href="/" class="flex items-center gap-2 sm:gap-3 group focus-ring rounded-lg flex-shrink-0">
				<div
					class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center"
				>
					<svg
						class="w-5 h-5 text-white"
						xmlns="http://www.w3.org/2000/svg"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<line x1="6" y1="3" x2="6" y2="15"></line>
						<circle cx="18" cy="6" r="3"></circle>
						<circle cx="6" cy="18" r="3"></circle>
						<path d="M18 9a9 9 0 0 1-9 9"></path>
					</svg>
				</div>
				<h1
					class="text-lg sm:text-xl font-bold text-foreground group-hover:text-primary transition-colors hidden sm:block"
				>
					RepoVision
				</h1>
			</a>

			<div class="flex items-center gap-1 sm:gap-2 flex-wrap justify-end">
				<div class="hidden md:flex items-center gap-2">
					<LiveStatusIndicator />
				</div>
				<AutoRefreshToggle />
				<FavoritesPanel onAnalyze={handleAnalyze} />
				<ThemeSwitcher />
				<AccessibilityPanel />
				<SettingsPanel />
			</div>
		</div>

		<div class="md:hidden mt-2">
			<LiveStatusIndicator />
		</div>
	</div>
</header>

<main class="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-12">
	{#if !repositoryData && !isLoading}
		<section class="text-center py-8 
sm:py-16 lg:py-24 relative overflow-hidden">
			<div
				class="absolute top-0 -left-4 w-48 sm:w-72 h-48 sm:h-72 bg-primary rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"
				aria-hidden="true"
			></div>
			<div
				class="absolute top-0 -right-4 w-48 sm:w-72 h-48 sm:h-72 bg-accent rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"
				aria-hidden="true"
			></div>
			<div
				class="absolute -bottom-8 left-20 w-48 sm:w-72 h-48 sm:h-72 bg-primary/50 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"
				aria-hidden="true"
			></div>

			<div class="relative z-10 animate-slideUp">
				<h2
					class="text-3xl sm:text-5xl lg:text-6xl font-extrabold mb-3 sm:mb-4 leading-tight gradient-text from-primary to-accent"
				>
					Uncover Your Code's Story
				</h2>
				<p class="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 max-w-3xl mx-auto px-2">
					Visualize Git repository history, contributors, and file changes with stunning interactive
					graphs.
				</p>

				<div class="max-w-3xl mx-auto px-2">
					<RepositoryInput 
                        onanalyze={handleAnalyze} 
                        {isLoading} 
                        {jobId}
                        {progress}
                        {stage}
                        {error}
                    />
				</div>
				<p class="text-xs sm:text-sm text-muted-foreground mt-3 sm:mt-4 px-2">
					<span class="font-semibold text-foreground">Tip:</span>
					<kbd
						class="bg-secondary text-secondary-foreground px-2 py-1 rounded-md font-mono text-xs"
					>
						Ctrl+K
					</kbd>
					to focus search,
					<kbd
						class="bg-secondary text-secondary-foreground px-2 py-1 rounded-md font-mono text-xs"
					>
						Ctrl+T
					</kbd>
					to toggle theme,
                    <kbd
						class="bg-secondary text-secondary-foreground px-2 py-1 rounded-md font-mono text-xs"
					>
						Ctrl+S
					</kbd>
					for settings
				</p>
			</div>
		</section>

		<section class="py-16 lg:py-24">
			<div class="max-w-5xl mx-auto text-center">
				<h3 class="text-3xl font-bold mb-12">How It Works</h3>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
					<div class="flex flex-col items-center animate-slideUp" style="animation-delay: 0.1s;">
						<div
							class="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold mb-4"
						>
							1
						</div>
						<h4 class="text-xl font-semibold mb-2">Enter a Repo URL</h4>
						<p class="text-muted-foreground">
							Paste the URL of any public Git repository from GitHub, GitLab, or Bitbucket.
						</p>
					</div>
					<div class="flex flex-col items-center animate-slideUp" style="animation-delay: 0.2s;">
						<div
							class="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold mb-4"
						>
							2
						</div>
						<h4 class="text-xl font-semibold mb-2">Analyze & Process</h4>
						<p class="text-muted-foreground">
							Our backend clones the repo, parses the commit history, and crunches the numbers in
							seconds.
						</p>
					</div>
					<div class="flex flex-col items-center animate-slideUp" style="animation-delay: 0.3s;">
						<div
							class="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold mb-4"
						>
							3
						</div>
						<h4 class="text-xl font-semibold mb-2">Visualize Insights</h4>
						<p class="text-muted-foreground">
							Explore interactive graphs, stats, and timelines to understand the project's
							evolution.
						</p>
					</div>
				</div>
			</div>
		</section>

		<section class="py-16 lg:py-24">
			<div class="max-w-5xl mx-auto text-center">
				<h3 class="text-3xl font-bold mb-12">Built with a Modern Tech Stack</h3>
				<div class="flex flex-wrap justify-center items-center gap-8">
					<div class="flex items-center gap-3 text-lg text-muted-foreground animate-fadeIn">
						<img src="https://svelte.dev/favicon.png" alt="SvelteKit" class="h-8 w-8" />
						<span>SvelteKit</span>
					</div>
					<div
						class="flex items-center gap-3 text-lg text-muted-foreground animate-fadeIn"
						style="animation-delay: 0.1s;"
>
						<img
							src="https://www.typescriptlang.org/favicon-32x32.png"
							alt="TypeScript"
							class="h-8 w-8"
						/>
						<span>TypeScript</span>
					</div>
					<div
						class="flex items-center gap-3 text-lg text-muted-foreground animate-fadeIn"
						style="animation-delay: 0.2s;"
					>
						<img
							src="https://tailwindcss.com/favicons/favicon-32x32.png?v=3"
							alt="Tailwind CSS"
							class="h-8 w-8"
						/>
						<span>Tailwind CSS</span>
					</div>
					<div
						class="flex items-center gap-3 text-lg text-muted-foreground animate-fadeIn"
						style="animation-delay: 0.3s;"
>
						<img src="https://d3js.org/favicon.png" alt="D3.js" class="h-8 w-8" />
						<span>D3.js</span>
					</div>
				</div>
			</div>
		</section>

		<section class="py-8 sm:py-16 lg:py-24 mt-6 sm:mt-12">
			<h3 class="text-2xl sm:text-4xl font-bold text-center mb-6 sm:mb-12">
				Features That Illuminate
			</h3>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
				<div
					class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-4 sm:p-6 hover-lift group animate-slideUp"
				>
					<div class="text-primary mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
						<svg
							class="h-8 sm:h-10 w-8 sm:w-10 mx-auto"
							viewBox="0 0 512 512"
							xmlns="http://www.w3.org/2000/svg"
							fill="none"
						>
							<circle
								cx="160"
								cy="96"
								r="48"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="32"
							></circle>
							<circle
								cx="160"
								cy="416"
								r="48"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="32"
							></circle>
							<line
								x1="160"
								y1="368"
								x2="160"
								y2="144"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="32"
							></line>
							<circle
								cx="352"
								cy="160"
								r="48"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="32"
							></circle>
							<path
								d="M352,208c0,128-192,48-192,160"
								stroke="currentColor"
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="32"
							></path>
						</svg>
					</div>
					<h4 class="text-lg sm:text-xl font-semibold text-center mb-2">
						Interactive Commit Graph
					</h4>
					<p class="text-muted-foreground text-center text-sm sm:text-base">
						Explore commit history, branches, and merges visually.
					</p>
				</div>
				<div
					class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-4 sm:p-6 hover-lift group animate-slideUp"
					style="animation-delay: 0.1s"
				>
					<div class="text-accent mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-8 sm:h-10 w-8 sm:w-10 mx-auto"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
							aria-hidden="true"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
							/>
						</svg>
					</div>
					<h4 class="text-lg sm:text-xl font-semibold text-center mb-2">Contributor Insights</h4>
					<p class="text-muted-foreground text-center text-sm sm:text-base">
						See who's driving the project with detailed statistics.
					</p>
				</div>
				<div
					class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-4 sm:p-6 hover-lift group animate-slideUp"
					style="animation-delay: 0.2s"
				>
					<div class="text-primary mb-3 sm:mb-4 group-hover:scale-110 transition-transform">
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-8 sm:h-10 w-8 sm:w-10 mx-auto"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
							aria-hidden="true"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
							/>
						</svg>
					</div>
					<h4 class="text-lg sm:text-xl font-semibold text-center mb-2">File Change Analysis</h4>
					<p class="text-muted-foreground text-center text-sm sm:text-base">
						Understand where and how the codebase evolves.
					</p>
				</div>
			</div>
		</section>

		<section class="py-16 lg:py-24 bg-card/50 rounded-lg">
			<div class="max-w-5xl mx-auto">
				<h3 class="text-3xl font-bold text-center mb-12">Who is RepoVision For?</h3>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
					<div class="flex flex-col items-center animate-fadeIn">
						<div class="bg-primary/10 text-primary p-4 rounded-full mb-4">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
								/>
							</svg>
						</div>
						<h4 class="text-xl font-semibold mb-2">Developers</h4>
						<p class="text-muted-foreground">
							Quickly understand the history of a new codebase, prepare for code reviews, and track
							your own contributions.
						</p>
					</div>
					<div class="flex flex-col items-center animate-fadeIn" style="animation-delay: 0.2s;">
						<div class="bg-primary/10 text-primary p-4 rounded-full mb-4">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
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
						<h4 class="text-xl font-semibold mb-2">Team Leads & Managers</h4>
						<p class="text-muted-foreground">
							Get a high-level overview of project velocity, identify key contributors, and monitor
							the health of your codebase.
						</p>
					</div>
					<div class="flex flex-col items-center animate-fadeIn" style="animation-delay: 0.4s;">
						<div class="bg-primary/10 text-primary p-4 rounded-full mb-4">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-8 w-8"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path d="M12 14l9-5-9-5-9 5 9 5z" />
								<path
									d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14z"
								/>
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"
								/>
							</svg>
						</div>
						<h4 class="text-xl font-semibold mb-2">Students & Open Source Fans</h4>
						<p class="text-muted-foreground">
							Explore your favorite open-source projects, learn how they are built, and discover
							the patterns of successful software.
						</p>
					</div>
				</div>
			</div>
		</section>

		<section class="py-16 lg:py-24">
			<div class="max-w-4xl mx-auto">
				<h3 class="text-3xl font-bold text-center mb-8">From a Side Project to a Powerful Tool</h3>
				<div class="space-y-6 text-muted-foreground text-lg">
					<p>
						RepoVision started as a simple side project to scratch a personal itch: I wanted a way to
						quickly visualize the history of a Git repository without cloning it locally and firing
						up a complex desktop client.
						The existing online tools felt clunky and outdated, and I
						knew there had to be a better way.
					</p>
					<p>
						What began as a weekend experiment in Svelte and TypeScript quickly grew into a
						full-fledged analysis tool.
						I became fascinated with the stories hidden within Git
						data—the ebb and flow of contributions, the evolution of the codebase, and the unsung
						heroes who refactor and fix bugs.
						This project is the result of that fascination.
					</p>
					<p>
						My goal is to provide a beautiful, fast, and insightful experience for developers, project
						managers, and anyone curious about the story behind the code.
						I hope you find it as useful
						and interesting as I do!
					</p>
				</div>
			</div>
		</section>

		<section class="py-16 lg:py-24 text-center">
			<h3 class="text-3xl font-bold mb-4">Ready to Dive In?</h3>
			<p class="text-muted-foreground text-lg mb-8">
				Analyze your first repository and see what you can uncover.
			</p>
			<button
				onclick={() => {
					const input = document.getElementById('repo-url') as HTMLInputElement;
					input?.focus();
				}}
				class="inline-flex items-center justify-center rounded-lg text-lg font-medium focus-ring bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 shadow-lg hover:shadow-primary/30 transition-shadow"
			>
				Get Started
			</button>
		</section>
	{:else if isLoading}
		{#if jobId}
		<div
			class="max-w-2xl mx-auto rounded-lg border border-border bg-card text-card-foreground shadow-sm p-4 sm:p-8 animate-slideUp"
			role="status"
			aria-live="polite"
			aria-label="Repository analysis in progress"
		>
			<ProgressIndicator {progress} {stage} />
		</div>
		{/if}
	{:else if repositoryData}
		<div class="animate-slideUp">
			<div
				class="mb-4 sm:mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
			>
				<div class="flex items-center gap-2">
					<button
						onclick={handleReset}
						class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-colors h-10 px-3 sm:px-4 py-2 gap-2"
						aria-label="Go back to search"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
							aria-hidden="true"
						>
							<path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
						</svg>
						Back to Search
					</button>
					<button
						onclick={toggleFavorite}
						class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 {isFavorite
							?
'bg-amber-400/20 text-amber-500'
							: 'bg-secondary text-secondary-foreground'} hover:bg-muted transition-colors h-10 w-10"
						aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
							fill={isFavorite ? 'currentColor' : 'none'}
							aria-hidden="true"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.25l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
							/>
						</svg>
					</button>
				</div>
				{#if fromCache}
					<div
						class="px-3 py-2 bg-primary/10 border border-primary/30 text-primary rounded-lg text-xs sm:text-sm flex items-center gap-2 w-full sm:w-auto justify-center sm:justify-start"
						role="status"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-4 w-4 flex-shrink-0"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
							aria-hidden="true"
						>
							<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
							<path d="M21 3v5h-5" />
							<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
							<path d="M3 21v-5h5" />
						</svg>
						Loaded from cache
					</div>
				{/if}
			</div>
			<VisualizationDashboard data={repositoryData} />
		</div>
	{/if}
</main>

<footer class="bg-card/50 border-t border-border 
mt-16">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
		<div class="flex flex-col sm:flex-row items-center justify-between gap-6">
			<div class="text-center sm:text-left">
				<p class="font-bold text-lg text-foreground">RepoVision</p>
				<p class="text-sm text-muted-foreground mt-1">
					&copy;
{new Date().getFullYear()} RepoVision. Visualizing the story behind the code.
				</p>
			</div>

			<div class="flex items-center gap-6">
				<a href="/about" class="text-sm text-muted-foreground hover:text-primary transition-colors">
					About
				</a>
				<a
					href="https://github.com/your-username/repovision"
					target="_blank"
					rel="noopener noreferrer"
					class="text-muted-foreground hover:text-primary transition-colors"
					aria-label="View source code on GitHub"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="h-5 w-5"
						><path
							d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
						/></svg
					>
				</a>
				<a
					href="mailto:contact@repovision.dev"
					class="text-muted-foreground hover:text-primary transition-colors"
					aria-label="Contact us via email"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
						class="h-5 w-5"
						><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 
1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline
							points="22,6 12,13 2,6"
						/></svg
					>
				</a>
			</div>
		</div>
	</div>
</footer>