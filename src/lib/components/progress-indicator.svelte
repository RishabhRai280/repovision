<script lang="ts">
	interface Props {
		progress: number;
		stage: string;
	}

	let { progress, stage } = $props();
</script>

<!-- Enhanced progress indicator with better animations and styling -->
<div class="space-y-4">
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-3">
			<div class="relative w-5 h-5">
				<div class="absolute inset-0 rounded-full border-2 border-primary/30"></div>
				<div class="absolute inset-0 rounded-full border-2 border-transparent border-t-primary border-r-primary animate-spin"></div>
			</div>
			<span class="text-foreground font-medium">{stage}</span>
		</div>
		<span class="text-muted-foreground text-sm font-medium">{Math.round(progress)}%</span>
	</div>

	<div class="w-full bg-secondary rounded-full h-2.5 overflow-hidden">
		<div
			class="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
			style="width: {progress}%"
		></div>
	</div>
</div>
