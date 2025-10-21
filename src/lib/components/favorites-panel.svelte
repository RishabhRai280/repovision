<script lang="ts">
	import { preferences } from '$lib/stores/preferences';

	let isOpen = $state(false);

	function removeFavorite(url: string) {
		preferences.removeFavoriteRepository(url);
	}

	function openRepository(url: string) {
		window.open(url, '_blank');
	}
</script>

<div class="relative">
	<button
		onclick={() => (isOpen = !isOpen)}
		class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 w-10"
		aria-label="Favorite repositories"
		aria-expanded={isOpen}
		aria-haspopup="menu"
		title="Favorites"
	>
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
				d="M5 5a2 2 0 012-2h6a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V5z"
			/>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M9 5a1 1 0 011-1h4a1 1 0 011 1v1H9V5z"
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
							class="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-muted transition-smooth group"
						>
							<button
								onclick={() => openRepository(repo)}
								class="flex-1 text-left text-sm text-primary hover:underline truncate focus-ring rounded"
								title={repo}
								aria-label={`Open ${repo}`}
							>
								{repo.split('/').slice(-2).join('/')}
							</button>
							<button
								onclick={() => removeFavorite(repo)}
								class="p-1 text-muted-foreground hover:text-destructive transition-smooth focus-ring rounded"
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
