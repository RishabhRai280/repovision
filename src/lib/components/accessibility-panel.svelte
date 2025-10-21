<script lang="ts">
	import { writable } from 'svelte/store';

	export const a11yPreferences = writable({
		reduceMotion: false,
		highContrast: false,
		largeText: false,
		focusIndicators: true,
		keyboardNavigation: true
	});

	let isOpen = $state(false);
	let prefs = $state({
		reduceMotion: false,
		highContrast: false,
		largeText: false,
		focusIndicators: true,
		keyboardNavigation: true
	});

	$effect(() => {
		if (typeof window !== 'undefined') {
			const stored = localStorage.getItem('a11yPreferences');
			if (stored) {
				prefs = JSON.parse(stored);
				a11yPreferences.set(prefs);
				applyA11ySettings(prefs);
			}
		}
	});

	function togglePreference(key: keyof typeof prefs) {
		prefs[key] = !prefs[key];
		a11yPreferences.set(prefs);
		localStorage.setItem('a11yPreferences', JSON.stringify(prefs));
		applyA11ySettings(prefs);
	}

	function applyA11ySettings(settings: typeof prefs) {
		if (typeof document === 'undefined') return;

		const root = document.documentElement;

		if (settings.reduceMotion) {
			root.classList.add('reduce-motion');
		} else {
			root.classList.remove('reduce-motion');
		}

		if (settings.highContrast) {
			root.classList.add('high-contrast');
		} else {
			root.classList.remove('high-contrast');
		}

		if (settings.largeText) {
			root.classList.add('large-text');
		} else {
			root.classList.remove('large-text');
		}
	}
</script>

<div class="relative">
	<button
		onclick={() => (isOpen = !isOpen)}
		class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 w-10"
		aria-label="Accessibility settings"
		aria-expanded={isOpen}
		aria-haspopup="menu"
		title="Accessibility options"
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
				d="M13 10V3L4 14h7v7l9-11h-7z"
			/>
		</svg>
	</button>

	{#if isOpen}
		<div
			class="absolute right-0 mt-2 w-64 rounded-lg border border-border bg-card shadow-lg z-50 animate-slideDown"
			role="menu"
		>
			<div class="p-4 space-y-4">
				<h3 class="font-semibold text-foreground text-sm">Accessibility Options</h3>

				<label class="flex items-center gap-3 cursor-pointer group">
					<input
						type="checkbox"
						checked={prefs.reduceMotion}
						onchange={() => togglePreference('reduceMotion')}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Reduce motion"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground group-hover:text-primary transition-smooth">
							Reduce Motion
						</p>
						<p class="text-xs text-muted-foreground">Minimize animations</p>
					</div>
				</label>

				<label class="flex items-center gap-3 cursor-pointer group">
					<input
						type="checkbox"
						checked={prefs.highContrast}
						onchange={() => togglePreference('highContrast')}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="High contrast mode"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground group-hover:text-primary transition-smooth">
							High Contrast
						</p>
						<p class="text-xs text-muted-foreground">Increase contrast</p>
					</div>
				</label>

				<label class="flex items-center gap-3 cursor-pointer group">
					<input
						type="checkbox"
						checked={prefs.largeText}
						onchange={() => togglePreference('largeText')}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Large text"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground group-hover:text-primary transition-smooth">
							Large Text
						</p>
						<p class="text-xs text-muted-foreground">Increase font size</p>
					</div>
				</label>

				<label class="flex items-center gap-3 cursor-pointer group">
					<input
						type="checkbox"
						checked={prefs.focusIndicators}
						onchange={() => togglePreference('focusIndicators')}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Focus indicators"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground group-hover:text-primary transition-smooth">
							Focus Indicators
						</p>
						<p class="text-xs text-muted-foreground">Show focus outlines</p>
					</div>
				</label>
			</div>
		</div>
	{/if}
</div>

<style>
	:global(.reduce-motion) {
		--animation-duration: 0.01ms !important;
		--animation-iteration-count: 1 !important;
	}

	:global(.reduce-motion *) {
		animation-duration: 0.01ms !important;
		animation-iteration-count: 1 !important;
		transition-duration: 0.01ms !important;
	}

	:global(.high-contrast) {
		--primary: 0 0% 0%;
		--foreground: 0 0% 100%;
		--background: 0 0% 100%;
		--border: 0 0% 0%;
	}

	:global(.large-text) {
		font-size: 1.125rem;
	}

	:global(.large-text h1) {
		font-size: 2.5rem;
	}

	:global(.large-text h2) {
		font-size: 2rem;
	}

	:global(.large-text h3) {
		font-size: 1.5rem;
	}
</style>
