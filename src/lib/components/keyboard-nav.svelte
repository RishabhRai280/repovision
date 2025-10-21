<script lang="ts">
	import { onMount } from 'svelte';
	import { writable } from 'svelte/store';

	let { items = [], onKeyDown = null } = $props();
	let selectedIndex = writable(0);

	onMount(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (onKeyDown) {
				onKeyDown(e);
				return;
			}

			selectedIndex.update(index => {
				switch (e.key) {
					case 'ArrowDown':
						e.preventDefault();
						return (index + 1) % items.length;
					case 'ArrowUp':
						e.preventDefault();
						return (index - 1 + items.length) % items.length;
					case 'Enter':
					case ' ':
						e.preventDefault();
						items[index]?.action();
						return index;
					case 'Escape':
						e.preventDefault();
						return 0;
					default:
						return index;
				}
			});
		}

		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	});
</script>

<div role="listbox" class="space-y-2">
	{#each items as item, index}
		<button
			role="option"
			aria-selected={$selectedIndex === index}
			onclick={() => {
				selectedIndex.set(index);
				item.action();
			}}
			onkeydown={(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					item.action();
				}
			}}
			class="w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-smooth {index ===
			$selectedIndex
				? 'bg-primary text-primary-foreground'
				: 'text-foreground hover:bg-muted'}"
		>
			{item.label}
		</button>
	{/each}
</div>
