<script lang="ts">
	import type { Commit } from '$lib/types';

	interface Props {
		commits: Commit[];
	}

	let { commits } = $props();

	// Calculate statistics
	const stats = $derived.by(() => {
		let totalFiles = 0;
		let totalAdditions = 0;
		let totalDeletions = 0;
		let maxAdditions = 0;
		let maxDeletions = 0;

		commits.forEach((commit) => {
			totalFiles += commit.filesChanged;
			totalAdditions += commit.additions;
			totalDeletions += commit.deletions;
			maxAdditions = Math.max(maxAdditions, commit.additions);
			maxDeletions = Math.max(maxDeletions, commit.deletions);
		});

		return {
			totalFiles,
			totalAdditions,
			totalDeletions,
			maxAdditions,
			maxDeletions,
			avgFilesPerCommit: commits.length > 0 ? (totalFiles / commits.length).toFixed(1) : 0,
		};
	});

	// Sort commits by files changed
	const sortedCommits = $derived(
		[...commits].sort((a, b) => b.filesChanged - a.filesChanged).slice(0, 20)
	);
</script>

<div class="space-y-6">
	<!-- Summary Stats -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Total Files Changed</div>
			<div class="text-3xl font-bold text-white mt-2">{stats.totalFiles}</div>
		</div>
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Total Additions</div>
			<div class="text-3xl font-bold text-green-400 mt-2">+{stats.totalAdditions.toLocaleString()}</div>
		</div>
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Total Deletions</div>
			<div class="text-3xl font-bold text-red-400 mt-2">-{stats.totalDeletions.toLocaleString()}</div>
		</div>
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Avg Files/Commit</div>
			<div class="text-3xl font-bold text-blue-400 mt-2">{stats.avgFilesPerCommit}</div>
		</div>
	</div>

	<!-- Top Commits by Files Changed -->
	<div>
		<h3 class="text-lg font-semibold text-white mb-4">Top Commits by Files Changed</h3>
		<div class="space-y-3">
			{#each sortedCommits as commit (commit.hash)}
				<div class="bg-slate-700 rounded-lg p-4 border border-slate-600 hover:border-slate-500 transition-colors">
					<div class="flex items-start justify-between mb-2">
						<div class="flex-1">
							<div class="font-mono text-sm text-slate-300 mb-1">{commit.hash.slice(0, 7)}</div>
							<div class="text-white font-medium truncate">{commit.message}</div>
							<div class="text-slate-400 text-sm mt-1">
								{commit.author} • {new Date(commit.date).toLocaleDateString()}
							</div>
						</div>
						<div class="text-right ml-4">
							<div class="text-slate-300 font-semibold">{commit.filesChanged} files</div>
						</div>
					</div>

					<!-- Change bars -->
					<div class="flex items-center gap-2 mt-3">
						<div class="flex-1 bg-slate-600 rounded-full h-2 overflow-hidden">
							<div
								class="h-full bg-gradient-to-r from-green-500 to-red-500"
								style="width: {Math.min(
									100,
									((commit.additions + commit.deletions) / (stats.maxAdditions + stats.maxDeletions)) * 100
								)}%"
							></div>
						</div>
						<div class="text-green-400 text-sm font-mono w-16 text-right">+{commit.additions}</div>
						<div class="text-red-400 text-sm font-mono w-16 text-right">-{commit.deletions}</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
