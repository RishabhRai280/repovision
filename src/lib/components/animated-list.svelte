<script lang="ts">
	interface Item {
		id: string;
		label: string;
		value?: string | number;
		icon?: string;
	}

	interface Props {
		items: Item[];
		animated?: boolean;
	}

	let { items, animated = true } = $props();
</script>

<div class="space-y-2">
	{#each items as item, index}
		<div
			class={`flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-muted transition-smooth ${
				animated ? `animate-slideUp stagger-item-${Math.min(index + 1, 5)}` : ''
			}`}
		>
			<div class="flex items-center gap-3">
				{#if item.icon}
					<span class="text-lg">{item.icon}</span>
				{/if}
				<span class="text-sm font-medium text-foreground">{item.label}</span>
			</div>
			{#if item.value}
				<span class="text-sm font-semibold text-primary">{item.value}</span>
			{/if}
		</div>
	{/each}
</div>
