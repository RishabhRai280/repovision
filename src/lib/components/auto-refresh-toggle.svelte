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
		: 'bg-secondary text-secondary-foreground hover:bg-muted'} transition-smooth h-10 px-4 py-2 gap-2"
	aria-label={isEnabled ? 'Disable auto-refresh' : 'Enable auto-refresh'}
	title={isEnabled ? 'Auto-refresh enabled' : 'Auto-refresh disabled'}
>
	<svg
		xmlns="http://www.w3.org/2000/svg"
		class={isEnabled ? 'h-5 w-5 animate-spin-slow' : 'h-5 w-5'}
		fill="none"
		viewBox="0 0 24 24"
		stroke="currentColor"
		aria-hidden="true"
	>
		<path
			stroke-linecap="round"
			stroke-linejoin="round"
			stroke-width="2"
			d="M4 4v5h.582m15.356 2A8.001 8.001 0 004 11V9m5 0V7a2 2 0 012-2h2a2 2 0 012 2v2m-3 0h3m-3 0a2 2 0 01-2 2H9m13-2a8.001 8.001 0 00-15.356-2H4"
		/>
	</svg>
	{isEnabled ? 'Refreshing' : 'Refresh'}
</button>
