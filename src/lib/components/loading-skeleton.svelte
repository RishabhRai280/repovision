<script lang="ts">
	interface Props {
		count?: number;
		height?: string;
		width?: string;
	}

	let { count = 3, height = 'h-12', width = 'w-full' } = $props();
</script>

<div class="space-y-3">
	{#each Array(count) as _, i}
		<div class={`${width} ${height} skeleton-loading rounded-lg`}></div>
	{/each}
</div>
