<script lang="ts">
	import type { Commit } from '$lib/types';

	interface Props {
		commits: Commit[];
	}

	let { commits } = $props();

	// Build a simple timeline visualization
	const timelineData = commits.slice(0, 50).map((commit, index) => ({
		...commit,
		y: index * 40,
	}));

	function formatDate(dateString: string): string {
		return new Date(dateString).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
		});
	}

	function truncateMessage(message: string, length: number = 60): string {
		return message.length > length ? message.substring(0, length) + '...' : message;
	}
</script>

<div class="space-y-4">
	<div class="flex items-center justify-between mb-6">
		<h3 class="text-lg font-semibold text-white">Commit Timeline (Last 50)</h3>
		<span class="text-sm text-slate-400">{commits.length} total commits</span>
	</div>

	<div class="relative">
		<!-- Timeline line -->
		<div class="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-purple-500"></div>

		<!-- Commits -->
		<div class="space-y-4">
			{#each timelineData as commit (commit.hash)}
				<div class="relative pl-20">
					<!-- Dot -->
					<div class="absolute left-0 top-1.5 w-4 h-4 bg-blue-500 rounded-full border-4 border-slate-800"></div>

					<!-- Commit card -->
					<div class="bg-slate-700 rounded-lg p-4 hover:bg-slate-600 transition-colors cursor-pointer group">
						<div class="flex items-start justify-between gap-4">
							<div class="flex-1 min-w-0">
								<p class="text-white font-medium truncate group-hover:text-blue-400 transition-colors">
									{truncateMessage(commit.message)}
								</p>
								<p class="text-sm text-slate-400 mt-1">
									{commit.author}
									<span class="text-slate-500">({commit.email})</span>
								</p>
								<p class="text-xs text-slate-500 mt-2">{formatDate(commit.date)}</p>
							</div>
							<div class="flex-shrink-0">
								<code class="text-xs bg-slate-800 text-blue-300 px-2 py-1 rounded font-mono">
									{commit.hash.substring(0, 7)}
								</code>
							</div>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
