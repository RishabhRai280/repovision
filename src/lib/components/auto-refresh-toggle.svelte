<script lang="ts">
	import { preferences } from '$lib/stores/preferences';
	import { liveData } from '$lib/stores/live-data';

	let isEnabled = $state(false);
	$effect(() => {
		isEnabled = $liveData.isPolling;
	});

	function toggleAutoRefresh() {
		if (isEnabled) {
			liveData.stopPolling();
		} else {
			// Start polling with callback
			liveData.startPolling(async () => {
				// This would be called periodically
				// In a real app, this would fetch updated data
			}, $preferences.refreshInterval);
		}
		isEnabled = !isEnabled;
	}
</script>

<button
	onclick={toggleAutoRefresh}
	class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 {isEnabled
		? 'bg-primary text-primary-foreground hover:bg-primary/90'
		: 'bg-secondary text-secondary-foreground hover:bg-muted'} transition-colors h-10 px-4 py-2 gap-2"
	aria-label={isEnabled ? 'Disable auto-refresh' : 'Enable auto-refresh'}
	title={isEnabled ? 'Auto-refresh enabled' : 'Auto-refresh disabled'}
>
	<svg
		xmlns="http://www.w3.org/2000/svg"
		class={isEnabled ? 'h-5 w-5 animate-spin-slow' : 'h-5 w-5'}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
		<path d="M21 3v5h-5" />
		<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
		<path d="M3 21v-5h5" />
	</svg>
	{isEnabled ? 'Refreshing' : 'Refresh'}
</button>