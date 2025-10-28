<script lang="ts">
	// --- NEW IMPORT ---
	import ProgressIndicator from './progress-indicator.svelte';
	// --- END NEW IMPORT ---

	// --- UPDATED PROPS DEFINITION ---
	interface Props {
		url?: string;
		onanalyze: (event: CustomEvent<string>) => void;
		// Props passed from parent (+page.svelte) for display
		isLoading: boolean;
		jobId: string | null;
		progress: number;
		stage: string;
		error: string | null;
	}

	let {
		url = '',
		onanalyze,
		isLoading,
		jobId,
		progress,
		stage,
		error
	} = $props<Props>();

	let recentRepos = $state<string[]>([]);

	$effect(() => {
		if (typeof window !== 'undefined') {
			const stored = localStorage.getItem('recentRepos');
			if (stored) {
				recentRepos = JSON.parse(stored);
			}
		}
	});

	function handleSubmit(e: Event) {
		e.preventDefault();
		if (url.trim()) {
			if (typeof window !== 'undefined') {
				const updated = [url.trim(), ...recentRepos.filter((r) => r !== url.trim())].slice(0, 3);
				recentRepos = updated;
				localStorage.setItem('recentRepos', JSON.stringify(updated));
			}

			const event = new CustomEvent('analyze', { detail: url.trim() });
			onanalyze(event);
		}
	}

	function setExample(example: string) {
		url = example;
		handleSubmit(new Event('submit'));
	}
</script>

<div class="w-full">
	<form onsubmit={handleSubmit} class="space-y-4">
		<div class="relative group">
			<div class="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-smooth"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="2"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
					/>
				</svg>
			</div>
			<input
				id="repo-url"
				type="text"
				bind:value={url}
				placeholder="Paste a public repository URL..."
				disabled={isLoading}
				class="w-full pl-12 pr-4 py-3 flex h-12 rounded-lg border border-border bg-card text-lg ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-ring disabled:cursor-not-allowed disabled:opacity-50 transition-smooth"
			/>
		</div>

		{#if error}
			<div
				class="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-600 dark:text-red-400 text-sm flex items-center gap-2 animate-slideDown"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5 flex-shrink-0"
					viewBox="0 0 20 20"
					fill="currentColor"
				>
					<path
						fill-rule="evenodd"
						d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 
0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
						clip-rule="evenodd"
					/>
				</svg>
				<p>{error}</p>
			</div>
		{/if}

		<button
			type="submit"
			disabled={isLoading ||
				!url.trim()}
			class="inline-flex items-center justify-center rounded-lg text-lg font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-4 py-2 w-full shadow-lg hover:shadow-primary/30 transition-smooth disabled:shadow-none"
		>
			{#if jobId}
				<div class="w-full px-2">
					<ProgressIndicator {progress} {stage} />
				</div>
			{:else if isLoading}
				<span>Analyzing...</span>
			{:else}
				<span>Analyze Now</span>
			{/if}
		</button>
	</form>

	{#if recentRepos.length > 0}
		<div class="mt-6 text-center">
			<span class="text-sm text-muted-foreground">Or try a recent one:</span>
			<div class="flex gap-2 justify-center mt-3 flex-wrap">
				{#each recentRepos as repo}
					<button
						type="button"
						onclick={() => setExample(repo)}
						class="inline-flex items-center justify-center rounded-lg text-xs font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary hover:bg-muted text-secondary-foreground px-3 py-1.5 truncate transition-smooth hover-lift"
						title={repo}
					>
						{repo.split('/').slice(-2).join('/')}
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>