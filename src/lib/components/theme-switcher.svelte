<script lang="ts">
	import { theme } from '$lib/theme';
	import type { Theme } from '$lib/theme';
	import { applyTheme } from '$lib/theme';

	const themes: Array<{ id: Theme; label: string; icon: string }> = [
		{ id: 'light', label: 'Light', icon: '☀️' },
		{ id: 'dark', label: 'Dark', icon: '🌙' },
		{ id: 'ocean', label: 'Ocean', icon: '🌊' },
		{ id: 'forest', label: 'Forest', icon: '🌲' },
		{ id: 'sunset', label: 'Sunset', icon: '🌅' },
		{ id: 'midnight', label: 'Midnight', icon: '✨' }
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
		class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 w-10"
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
						class="w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-smooth flex items-center gap-2 {$theme === themeOption.id
							? 'bg-primary text-primary-foreground'
							: 'text-foreground hover:bg-muted'}"
						role="menuitem"
					>
						<span>{themeOption.icon}</span>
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
