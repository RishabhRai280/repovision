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
				return bActivity - aActivity;
			})
	);
</script>

<div class="space-y-6">
	<!-- Summary Stats -->
	<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Main Branch</div>
			<div class="text-lg font-bold text-white mt-2 truncate">{stats.mainBranch}</div>
		</div>
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Active Branches</div>
			<div class="text-3xl font-bold text-blue-400 mt-2">{stats.activeBranches}</div>
		</div>
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Ahead of Main</div>
			<div class="text-3xl font-bold text-green-400 mt-2">{stats.branchesAhead}</div>
		</div>
		<div class="bg-slate-700 rounded-lg p-4 border border-slate-600">
			<div class="text-slate-400 text-sm font-medium">Behind Main</div>
			<div class="text-3xl font-bold text-orange-400 mt-2">{stats.branchesBehind}</div>
		</div>
	</div>

	<!-- Branch List -->
	<div>
		<h3 class="text-lg font-semibold text-white mb-4">Branch Activity</h3>
		<div class="space-y-3">
			{#each sortedBranches as branch (branch.name)}
				<div class="bg-slate-700 rounded-lg p-4 border border-slate-600 hover:border-slate-500 transition-colors">
					<div class="flex items-start justify-between mb-3">
						<div class="flex-1">
							<div class="flex items-center gap-2">
								<span class="font-mono text-sm text-slate-300">{branch.commit.slice(0, 7)}</span>
								<span class="text-white font-medium">{branch.name}</span>
								{#if branch.isHead}
									<span class="px-2 py-1 bg-blue-500 text-white text-xs rounded font-medium">HEAD</span>
								{/if}
							</div>
							<div class="text-slate-400 text-sm mt-1">
								{new Date(branch.lastCommitDate).toLocaleDateString()}
							</div>
						</div>
					</div>

					<!-- Ahead/Behind indicators -->
					<div class="flex items-center gap-4">
						{#if branch.commitsAhead > 0}
							<div class="flex items-center gap-2">
								<div class="w-2 h-2 rounded-full bg-green-400"></div>
								<span class="text-green-400 text-sm font-medium">{branch.commitsAhead} ahead</span>
							</div>
						{/if}
						{#if branch.commitsBehind > 0}
							<div class="flex items-center gap-2">
								<div class="w-2 h-2 rounded-full bg-orange-400"></div>
								<span class="text-orange-400 text-sm font-medium">{branch.commitsBehind} behind</span>
							</div>
						{/if}
						{#if branch.commitsAhead === 0 && branch.commitsBehind === 0}
							<div class="flex items-center gap-2">
								<div class="w-2 h-2 rounded-full bg-slate-500"></div>
								<span class="text-slate-400 text-sm">In sync</span>
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
