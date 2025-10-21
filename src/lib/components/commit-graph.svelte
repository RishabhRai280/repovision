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
		const firstLine = message.split('\n')[0];
		return firstLine.length > length ? firstLine.substring(0, length) + '...' : firstLine;
	}
</script>

<div class="space-y-4">
	<div class="flex items-center justify-between mb-6">
		<h3 class="text-lg font-semibold text-foreground">Commit Timeline (Last 50)</h3>
		<span class="text-sm text-muted-foreground">{commits.length} total commits</span>
	</div>

	<div class="relative">
		<div class="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary to-accent"></div>

		<div class="space-y-4">
			{#each timelineData as commit (commit.hash)}
				<div class="relative pl-12">
					<div class="absolute left-0 top-1.5 w-8 h-8 bg-background flex items-center justify-center">
						<div class="w-4 h-4 bg-primary rounded-full border-4 border-background group-hover:bg-accent transition-colors"></div>
					</div>
					
					<div class="bg-card/50 hover:bg-muted/50 rounded-lg p-4 border border-border hover:border-primary/50 transition-colors cursor-pointer group">
						<div class="flex items-start justify-between gap-4">
							<div class="flex-1 min-w-0">
								<p class="text-foreground font-medium truncate group-hover:text-primary transition-colors">
									{truncateMessage(commit.message)}
								</p>
								<p class="text-sm text-muted-foreground mt-1">
									{commit.author}
									<span class="text-muted-foreground/80">({commit.email})</span>
								</p>
								<p class="text-xs text-muted-foreground/80 mt-2">{formatDate(commit.date)}</p>
							</div>
							<div class="flex-shrink-0">
								<code class="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded font-mono">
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