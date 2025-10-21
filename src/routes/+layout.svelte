<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { theme, initializeTheme, applyTheme } from '$lib/theme';

	let { children } = $props();

	onMount(() => {
		initializeTheme();
	});

	$effect(() => {
		if (typeof document !== 'undefined') {
			applyTheme($theme);
		}
	});
</script>

{@render children()}
