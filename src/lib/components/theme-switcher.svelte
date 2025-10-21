<script lang="ts">
	import { theme } from '$lib/theme';
	import type { Theme } from '$lib/theme';
	import { applyTheme } from '$lib/theme';
	const themes: Array<{ id: Theme; label: string; icon: string }> = [
		{ id: 'light', label: 'Light', icon: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M17.66 6.34l1.41-1.41' },
		{ id: 'dark', label: 'Dark', icon: 'M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z' },
		{ id: 'ocean', label: 'Ocean', icon: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' },
		{ id: 'forest', label: 'Forest', icon: 'M12 2l-7 12h14l-7-12z' },
		{ id: 'sunset', label: 'Sunset', icon: 'M12 2a9.9 9.9 0 00-6.36 1.76A10 10 0 0012 22a10 10 0 006.36-18.24A9.9 9.9 0 0012 2z' },
		{ id: 'midnight', label: 'Midnight', icon: 'M12 2l1.09 2.18L15.36 5l-2.18 2.18L12 9.36l-1.18-2.18L8.64 5l2.27-1.18L12 2zm0 16l-1.09-2.18L8.64 15l2.18-2.18L12 10.64l1.18 2.18L15.36 15l-2.27 1.18L12 18z' }
	];
	let isOpen = $state(false);

	function handleThemeChange(newTheme: Theme) {
		applyTheme(newTheme);
		isOpen = false;
	}
</script>

<div class="relative">
	<button
		onclick={() => (isOpen = !isOpen)}
		class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-colors h-10 w-10"
		aria-label="Toggle theme"
		aria-expanded={isOpen}
		aria-haspopup="menu"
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
				d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
			/>
		</svg>
	</button>

	{#if isOpen}
		<div
			class="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-card shadow-lg z-50 animate-slideDown"
			role="menu"
		>
			<div class="p-2 space-y-1">
				{#each themes as themeOption}
					<button
						onclick={() => handleThemeChange(themeOption.id)}
						class="w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-3 {$theme ===
						themeOption.id
							? 'bg-primary text-primary-foreground'
							: 'text-foreground hover:bg-muted'}"
						role="menuitem"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-5 w-5"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
							stroke-width="2"
						>
							<path stroke-linecap="round" stroke-linejoin="round" d={themeOption.icon} />
						</svg>
						<span>{themeOption.label}</span>
						{#if $theme === themeOption.id}
							<svg
								xmlns="http://www.w3.org/2000/svg"
								class="h-4 w-4 ml-auto"
								fill="currentColor"
								viewBox="0 0 20 20"
							>
								<path
									fill-rule="evenodd"
									d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
									clip-rule="evenodd"
								/>
							</svg>
						{/if}
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>