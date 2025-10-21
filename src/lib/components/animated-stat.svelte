<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		label: string;
		value: number | string;
		icon?: string;
		color?: 'primary' | 'accent' | 'success' | 'warning';
		animated?: boolean;
	}

	let { label, value, icon, color = 'primary', animated = true } = $props();
	let displayValue = $state(0);

	onMount(() => {
		if (animated && typeof value === 'number') {
			const target = value;
			const duration = 1000;
			const start = Date.now();

			const animate = () => {
				const elapsed = Date.now() - start;
				const progress = Math.min(elapsed / duration, 1);
				displayValue = Math.floor(target * progress);

				if (progress < 1) {
					requestAnimationFrame(animate);
				} else {
					displayValue = target;
				}
			};

			animate();
		}
	});

	const colorClasses = {
		primary: 'text-primary',
		accent: 'text-accent',
		success: 'text-green-500',
		warning: 'text-orange-500'
	};
</script>

<div class="rounded-lg border border-border bg-card p-6 animate-slideUp hover-lift">
	<div class="flex items-start justify-between">
		<div>
			<p class="text-sm font-medium text-muted-foreground">{label}</p>
			<p class="text-3xl font-bold text-foreground mt-2">
				{animated && typeof value === 'number' ? displayValue.toLocaleString() : value}
			</p>
		</div>
		{#if icon}
			<div class={`text-2xl ${colorClasses[color]}`}>
				{icon}
			</div>
		{/if}
	</div>
</div>
