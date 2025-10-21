<script lang="ts">
	import type { Branch } from '$lib/types';

	interface Props {
		branches: Branch[];
	}

	let { branches } = $props();
	// Calculate statistics
	const stats = $derived.by(() => {
		const mainBranch = branches.find((b) => b.name === 'main' || b.name === 'master');
		const activeBranches = branches.filter((b) => !b.name.includes('HEAD'));
		const branchesAhead = branches.filter((b) => b.commitsAhead > 0);
		const branchesBehind = branches.filter((b) => b.commitsBehind > 0);

		return {
			mainBranch: mainBranch?.name || 'N/A',
			activeBranches: activeBranches.length,
			branchesAhead: branchesAhead.length,
			branchesBehind: branchesBehind.length,
		};
	});
	// Sort branches by activity
	const sortedBranches = $derived(
		[...branches]
			.filter((b) => !b.name.includes('HEAD'))
			.sort((a, b) => {
				const aActivity = a.commitsAhead + a.commitsBehind;
				const bActivity = b.commitsAhead + b.commitsBehind;
				if (bActivity !== aActivity) {
					return bActivity - aActivity;
				}
				return new Date(b.lastCommitDate).getTime() - new Date(a.lastCommitDate).getTime();
			})
	);
</script>

<div class="space-y-6">
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
		<div class="bg-card rounded-lg p-4 border border-border">
			<div class="text-muted-foreground text-sm font-medium">Main Branch</div>
			<div class="text-lg font-bold text-foreground mt-2 truncate">{stats.mainBranch}</div>
		</div>
		<div class="bg-card rounded-lg p-4 border border-border">
			<div class="text-muted-foreground text-sm font-medium">Active Branches</div>
			<div class="text-3xl font-bold text-primary mt-2">{stats.activeBranches}</div>
		</div>
		<div class="bg-card rounded-lg p-4 border border-border">
			<div class="text-muted-foreground text-sm font-medium">Ahead of Main</div>
			<div class="text-3xl font-bold text-green-500 mt-2">{stats.branchesAhead}</div>
		</div>
		<div class="bg-card rounded-lg p-4 border border-border">
			<div class="text-muted-foreground text-sm font-medium">Behind Main</div>
			<div class="text-3xl font-bold text-orange-500 mt-2">{stats.branchesBehind}</div>
		</div>
	</div>

	<div>
		<h3 class="text-lg font-semibold text-foreground mb-4">Branch Activity</h3>
		<div class="space-y-3">
			{#each sortedBranches as branch (branch.name)}
				<div class="bg-card/50 rounded-lg p-4 border border-border hover:border-primary/50 transition-colors">
					<div class="flex items-start justify-between mb-3">
						<div class="flex-1 min-w-0">
							<div class="flex items-center gap-2">
								<span class="font-mono text-xs text-muted-foreground">{branch.commit.slice(0, 7)}</span>
								<span class="text-foreground font-medium truncate">{branch.name}</span>
								{#if branch.isHead}
									<span class="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full font-medium">HEAD</span>
								{/if}
							</div>
							<div class="text-muted-foreground text-sm mt-1">
								Last updated: {new Date(branch.lastCommitDate).toLocaleDateString()}
							</div>
						</div>
					</div>

					<div class="flex items-center gap-4 text-sm">
						{#if branch.commitsAhead === 0 && branch.commitsBehind === 0}
							<div class="flex items-center gap-2 text-muted-foreground">
								<div class="w-2 h-2 rounded-full bg-gray-500"></div>
								<span>In sync with {stats.mainBranch}</span>
							</div>
						{:else}
							{#if branch.commitsAhead > 0}
								<div class="flex items-center gap-2">
									<div class="w-2 h-2 rounded-full bg-green-500"></div>
									<span class="text-green-500 font-medium">{branch.commitsAhead} ahead</span>
								</div>
							{/if}
							{#if branch.commitsBehind > 0}
								<div class="flex items-center gap-2">
									<div class="w-2 h-2 rounded-full bg-orange-500"></div>
									<span class="text-orange-500 font-medium">{branch.commitsBehind} behind</span>
								</div>
							{/if}
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>