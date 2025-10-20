<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { theme, toggleTheme } from '$lib/theme';

	let { children } = $props();

	onMount(() => {
		const storedTheme = localStorage.getItem('theme');
		if (storedTheme) {
			$theme = storedTheme;
		} else {
			const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
			$theme = prefersDark ? 'dark' : 'light';
		}
	});

	$effect(() => {
		if (typeof document !== 'undefined') {
			if ($theme === 'dark') {
				document.documentElement.classList.add('dark');
			} else {
				document.documentElement.classList.remove('dark');
			}
			localStorage.setItem('theme', $theme);
		}
	});
</script>

{@render children()}