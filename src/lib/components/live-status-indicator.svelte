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
				<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
				<path d="M21 3v5h-5" />
				<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
				<path d="M3 21v-5h5" />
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
