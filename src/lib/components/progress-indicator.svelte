<script lang="ts">
	interface Props {
		progress: number;
		stage: string;
	}

	let { progress, stage } = $props();
</script>

<div class="space-y-4">
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-2">
			<div class="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin"></div>
			<span class="text-slate-300 font-medium">{stage}</span>
		</div>
		<span class="text-slate-400 text-sm">{Math.round(progress)}%</span>
	</div>

	<div class="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
		<div
			class="h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300"
			style="width: {progress}%"
		></div>
	</div>
</div>