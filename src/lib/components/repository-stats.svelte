<script lang="ts">
	import type { RepositoryData } from '$lib/types';

	interface Props {
		data: RepositoryData;
	}

	let { data } = $props();

	function formatDate(dateString: string): string {
		if (!dateString) return 'N/A';
		return new Date(dateString).toLocaleDateString('en-US', {
			month: 'long',
			day: 'numeric',
			year: 'numeric'
		});
	}

	const daysSinceFirstCommit = $derived.by(() => {
		if (!data.firstCommit || !data.lastCommit) return 0;
		const firstDate = new Date(data.firstCommit);
		const lastDate = new Date(data.lastCommit);
		return Math.floor((lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24));
	});
</script>

<div class="space-y-8">
	<div>
		<h3 class="text-xl font-bold text-white mb-4">Repository Overview</h3>
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
			<div class="bg-gray-700/50 rounded-lg p-5 border border-gray-600/50 flex items-start gap-4">
				<div class="bg-blue-600/20 text-blue-300 p-2 rounded-md">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-400 mb-1">Total Commits</p>
					<p class="text-2xl font-bold text-white">{data.totalCommits.toLocaleString()}</p>
				</div>
			</div>
			<div class="bg-gray-700/50 rounded-lg p-5 border border-gray-600/50 flex items-start gap-4">
				<div class="bg-purple-600/20 text-purple-300 p-2 rounded-md">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					  <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-400 mb-1">Contributors</p>
					<p class="text-2xl font-bold text-white">{data.contributors.length}</p>
				</div>
			</div>
			<div class="bg-gray-700/50 rounded-lg p-5 border border-gray-600/50 flex items-start gap-4">
				<div class="bg-green-600/20 text-green-300 p-2 rounded-md">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					  <path stroke-linecap="round" stroke-linejoin="round" d="M10 21h7a2 2 0 002-2V5a2 2 0 00-2-2h-7a2 2 0 00-2 2v14a2 2 0 002 2zM10 11h2v2h-2v-2zm0-4h2v2h-2V7z" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-400 mb-1">Total Branches</p>
					<p class="text-2xl font-bold text-white">{data.totalBranches}</p>
				</div>
			</div>
			<div class="bg-gray-700/50 rounded-lg p-5 border border-gray-600/50 flex items-start gap-4">
				<div class="bg-pink-600/20 text-pink-300 p-2 rounded-md">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					  <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
					</svg>
				</div>
				<div>
					<p class="text-sm text-gray-400 mb-1">Repository Age</p>
					<p class="text-2xl font-bold text-white">{daysSinceFirstCommit} <span class="text-lg">days</span></p>
				</div>
			</div>
		</div>
	</div>

	<div>
		<h3 class="text-xl font-bold text-white mb-4">Project Timeline</h3>
		<div class="bg-gray-700/50 rounded-lg p-6 border border-gray-600/50 space-y-4">
			<div class="flex items-center gap-4">
				<div class="text-green-400">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<div class="flex-1 flex justify-between items-center">
					<p class="font-semibold text-gray-300">First Commit</p>
					<p class="text-sm text-white">{formatDate(data.firstCommit)}</p>
				</div>
			</div>
			<div class="border-t border-gray-600/50"></div>
			<div class="flex items-center gap-4">
				<div class="text-blue-400">
					<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
					</svg>
				</div>
				<div class="flex-1 flex justify-between items-center">
					<p class="font-semibold text-gray-300">Last Commit</p>
					<p class="text-sm text-white">{formatDate(data.lastCommit)}</p>
				</div>
			</div>
		</div>
	</div>
</div>
