<script lang="ts">
	import { liveData, lastUpdateFormatted } from '$lib/stores/live-data';
	import { preferences } from '$lib/stores/preferences';

	let showNotification = $state(false);

	$effect(() => {
		if ($liveData.hasUpdates && $preferences.notificationsEnabled) {
			showNotification = true;
			const timer = setTimeout(() => {
				showNotification = false;
			}, 5000);
			return () => clearTimeout(timer);
		}
	});
</script>

<div class="flex items-center gap-2">
	<!-- Live Status Indicator -->
	<div class="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm">
		<div
			class="w-2 h-2 rounded-full {$liveData.isPolling
				? 'bg-green-500 animate-pulse'
				: 'bg-muted-foreground'}"
			aria-hidden="true"
		></div>
		<span class="text-xs font-medium">
			{$liveData.isPolling ? 'Live' : 'Offline'}
		</span>
		<span class="text-xs text-muted-foreground">
			{$lastUpdateFormatted}
		</span>
	</div>

	<!-- Update Notification -->
	{#if showNotification}
		<div
			class="px-3 py-2 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm flex items-center gap-2 animate-slideDown"
			role="status"
			aria-live="polite"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-4 w-4 animate-spin-slow"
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
			<span>Data updated</span>
			<button
				onclick={() => {
					liveData.markUpdatesRead();
					showNotification = false;
				}}
				class="ml-2 text-xs font-medium hover:underline focus-ring rounded"
				aria-label="Dismiss notification"
			>
				Dismiss
			</button>
		</div>
	{/if}
</div>
