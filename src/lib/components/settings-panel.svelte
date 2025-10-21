<script lang="ts">
	import { preferences } from '$lib/stores/preferences';
	import type { UserPreferences } from '$lib/stores/preferences';

	let isOpen = $state(false);
	let localPrefs = $state<UserPreferences>({ ...$preferences });

	$effect(() => {
		localPrefs = { ...$preferences };
	});

	function handleSave() {
		preferences.save(localPrefs);
		isOpen = false;
	}

	function handleReset() {
		if (confirm('Reset all settings to defaults?')) {
			preferences.reset();
			localPrefs = { ...$preferences };
		}
	}
</script>

<div class="relative">
	<button
		onclick={() => (isOpen = !isOpen)}
		class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 w-10"
		aria-label="User settings"
		aria-expanded={isOpen}
		aria-haspopup="menu"
		title="Settings"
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
				d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
			/>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
			/>
		</svg>
	</button>

	{#if isOpen}
		<div
			class="absolute right-0 mt-2 w-80 rounded-lg border border-border bg-card shadow-lg z-50 animate-slideDown max-h-96 overflow-y-auto"
			role="menu"
		>
			<div class="p-4 space-y-4">
				<h3 class="font-semibold text-foreground text-sm">User Preferences</h3>

				<!-- Items Per Page -->
				<div class="space-y-2">
					<label for="items-per-page" class="text-sm font-medium text-foreground">Items Per Page</label>
					<input
						id="items-per-page"
						type="number"
						min="10"
						max="200"
						step="10"
						bind:value={localPrefs.itemsPerPage}
						class="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Items per page"
					/>
				</div>

				<!-- Default View -->
				<div class="space-y-2">
					<label for="default-view" class="text-sm font-medium text-foreground">Default View</label>
					<select
						id="default-view"
						bind:value={localPrefs.defaultView}
						class="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Default view"
					>
						<option value="stats">Overview</option>
						<option value="interactive">Graph</option>
						<option value="timeline">Timeline</option>
						<option value="files">Files</option>
						<option value="branches">Branches</option>
						<option value="contributors">Contributors</option>
					</select>
				</div>

				<!-- Auto Refresh -->
				<label class="flex items-center gap-3 cursor-pointer">
					<input
						type="checkbox"
						bind:checked={localPrefs.autoRefresh}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Enable auto-refresh"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground">Auto Refresh</p>
						<p class="text-xs text-muted-foreground">Automatically update data</p>
					</div>
				</label>

				{#if localPrefs.autoRefresh}
					<div class="space-y-2 pl-7">
						<label for="refresh-interval" class="text-sm font-medium text-foreground">Refresh Interval (ms)</label>
						<input
							id="refresh-interval"
							type="number"
							min="5000"
							max="300000"
							step="5000"
							bind:value={localPrefs.refreshInterval}
							class="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
							aria-label="Refresh interval"
						/>
					</div>
				{/if}

				<!-- Compact Mode -->
				<label class="flex items-center gap-3 cursor-pointer">
					<input
						type="checkbox"
						bind:checked={localPrefs.compactMode}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Enable compact mode"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground">Compact Mode</p>
						<p class="text-xs text-muted-foreground">Reduce spacing and padding</p>
					</div>
				</label>

				<!-- Show Animations -->
				<label class="flex items-center gap-3 cursor-pointer">
					<input
						type="checkbox"
						bind:checked={localPrefs.showAnimations}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Show animations"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground">Show Animations</p>
						<p class="text-xs text-muted-foreground">Enable visual animations</p>
					</div>
				</label>

				<!-- Notifications -->
				<label class="flex items-center gap-3 cursor-pointer">
					<input
						type="checkbox"
						bind:checked={localPrefs.notificationsEnabled}
						class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
						aria-label="Enable notifications"
					/>
					<div class="flex-1">
						<p class="text-sm font-medium text-foreground">Notifications</p>
						<p class="text-xs text-muted-foreground">Show analysis notifications</p>
					</div>
				</label>

				<!-- Data Retention -->
				<div class="space-y-2">
					<label for="data-retention" class="text-sm font-medium text-foreground">Data Retention</label>
					<select
						id="data-retention"
						bind:value={localPrefs.dataRetention}
						class="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Data retention period"
					>
						<option value="week">1 Week</option>
						<option value="month">1 Month</option>
						<option value="year">1 Year</option>
						<option value="all">All Time</option>
					</select>
				</div>

				<!-- Action Buttons -->
				<div class="flex gap-2 pt-2 border-t border-border">
					<button
						onclick={handleReset}
						class="flex-1 inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 px-4 py-2"
						aria-label="Reset settings to defaults"
					>
						Reset
					</button>
					<button
						onclick={handleSave}
						class="flex-1 inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth h-10 px-4 py-2"
						aria-label="Save settings"
					>
						Save
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>
