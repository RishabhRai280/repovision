<script lang="ts">
	import { preferences } from '$lib/stores/preferences';
	import { createEventDispatcher } from 'svelte';

	let isOpen = $state(false);
	const dispatch = createEventDispatcher<{ analyze: string }>();

	function removeFavorite(url: string) {
		preferences.removeFavoriteRepository(url);
	}

	function analyzeFavorite(url: string) {
		dispatch('analyze', url);
		isOpen = false;
	}
</script>

<div class="relative">
	<button
		onclick={() => (isOpen = !isOpen)}
		class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-colors h-10 w-10"
		aria-label="Favorite repositories"
		aria-expanded={isOpen}
		aria-haspopup="menu"
		title="Favorites"
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="h-5 w-5"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path
				d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.25l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
			/>
		</svg>
	</button>

	{#if isOpen}
		<div
			class="absolute right-0 mt-2 w-72 rounded-lg border border-border bg-card shadow-lg z-50 animate-slideDown max-h-96 overflow-y-auto"
			role="menu"
		>
			<div class="p-4 space-y-2">
				<h3 class="font-semibold text-foreground text-sm mb-3">Favorite Repositories</h3>

				{#if $preferences.favoriteRepositories.length === 0}
					<p class="text-sm text-muted-foreground text-center py-4">No favorites yet</p>
				{:else}
					{#each $preferences.favoriteRepositories as repo}
						<div
							class="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-muted transition-colors group"
						>
							<button
								onclick={() => analyzeFavorite(repo)}
								class="flex-1 text-left text-sm text-primary hover:underline truncate focus-ring rounded"
								title={repo}
								aria-label={`Analyze ${repo}`}
							>
								{repo.split('/').slice(-2).join('/')}
							</button>
							<button
								onclick={() => removeFavorite(repo)}
								class="p-1 text-muted-foreground hover:text-red-500 transition-colors focus-ring rounded"
								aria-label={`Remove ${repo} from favorites`}
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
									aria-hidden="true"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>
					{/each}
				{/if}
			</div>
		</div>
	{/if}
</div>