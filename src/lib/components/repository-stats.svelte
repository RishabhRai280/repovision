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
		const diff = Math.abs(lastDate.getTime() - firstDate.getTime());
		if (isNaN(diff)) return 0;
		return Math.floor(diff / (1000 * 60 * 60 * 24));
	});
</script>

<div class="space-y-8">
	<div>
		<h3 class="text-lg font-semibold text-foreground mb-4">Repository Overview</h3>
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
			<div class="bg-card/50 rounded-lg p-5 border border-border flex items-start gap-4">
				<div class="bg-primary/10 text-primary p-2 rounded-md">
					<svg
						class="h-6 w-6"
						fill="currentColor"
						viewBox="0 0 24 24"
						xmlns="http://www.w3.org/2000/svg"
						aria-hidden="true"
					>
						<path
							d="M19.01 15.163V7.997C19.005 6.391 17.933 4 15 4V2l-4 3 4 3V6c1.829 0 2.001 1.539 2.01 2v7.163c-1.44.434-2.5 1.757-2.5 3.337 0 1.93 1.57 3.5 3.5 3.5s3.5-1.57 3.5-3.5c0-1.58-1.06-2.903-2.5-3.337zm-1 4.837c-.827 0-1.5-.673-1.5-1.5s.673-1.5 1.5-1.5 1.5.673 1.5 1.5-.673 1.5-1.5 1.5zM9.5 5.5C9.5 3.57 7.93 2 6 2S2.5 3.57 2.5 5.5c0 1.58 1.06 2.903 2.5 3.337v6.326c-1.44.434-2.5 1.757-2.5 3.337C2.5 20.43 4.07 22 6 22s3.5-1.57 3.5-3.5c0-1.58-1.06-2.903-2.5-3.337V8.837C8.44 8.403 9.5 7.08 9.5 5.5zm-5 0C4.5 4.673 5.173 4 6 4s1.5.673 1.5 1.5S6.827 7 6 7s-1.5-.673-1.5-1.5zm3 13c0 .827-.673 1.5-1.5 1.5s-1.5-.673-1.5-1.5S5.173 17 6 17s1.5.673 1.5 1.5z"
						></path>
					</svg>
				</div>
				<div>
					<p class="text-sm text-muted-foreground mb-1">Total Commits</p>
					<p class="text-2xl font-bold text-foreground">{data.totalCommits.toLocaleString()}</p>
				</div>
			</div>
			<div class="bg-card/50 rounded-lg p-5 border border-border flex items-start gap-4">
				<div class="bg-primary/10 text-primary p-2 rounded-md">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						stroke-width="2"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
						/>
					</svg>
				</div>
				<div>
					<p class="text-sm text-muted-foreground mb-1">Contributors</p>
					<p class="text-2xl font-bold text-foreground">{data.contributors.length}</p>
				</div>
			</div>
			<div class="bg-card/50 rounded-lg p-5 border border-border flex items-start gap-4">
				<div class="bg-primary/10 text-primary p-2 rounded-md">
					<svg
						class="h-6 w-6"
						viewBox="0 0 512 512"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
					>
						<circle
							cx="160"
							cy="96"
							r="48"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></circle>
						<circle
							cx="160"
							cy="416"
							r="48"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></circle>
						<line
							x1="160"
							y1="368"
							x2="160"
							y2="144"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></line>
						<circle
							cx="352"
							cy="160"
							r="48"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></circle>
						<path
							d="M352,208c0,128-192,48-192,160"
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></path>
					</svg>
				</div>
				<div>
					<p class="text-sm text-muted-foreground mb-1">Total Branches</p>
					<p class="text-2xl font-bold text-foreground">{data.totalBranches}</p>
				</div>
			</div>
			<div class="bg-card/50 rounded-lg p-5 border border-border flex items-start gap-4">
				<div class="bg-primary/10 text-primary p-2 rounded-md">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						stroke-width="2"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
						/>
					</svg>
				</div>
				<div>
					<p class="text-sm text-muted-foreground mb-1">Repository Age</p>
					<p class="text-2xl font-bold text-foreground">{daysSinceFirstCommit} <span class="text-lg">days</span></p>
				</div>
			</div>
		</div>
	</div>

	<div>
		<h3 class="text-lg font-semibold text-foreground mb-4">Project Timeline</h3>
		<div class="bg-card/50 rounded-lg p-6 border border-border space-y-4">
			<div class="flex items-center gap-4">
				<div class="text-green-500">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						stroke-width="2"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
				</div>
				<div class="flex-1 flex justify-between items-center">
					<p class="font-semibold text-muted-foreground">First Commit</p>
					<p class="text-sm text-foreground">{formatDate(data.firstCommit)}</p>
				</div>
			</div>
			<div class="border-t border-border"></div>
			<div class="flex items-center gap-4">
				<div class="text-primary">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-6 w-6"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						stroke-width="2"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
						/>
					</svg>
				</div>
				<div class="flex-1 flex justify-between items-center">
					<p class="font-semibold text-muted-foreground">Last Commit</p>
					<p class="text-sm text-foreground">{formatDate(data.lastCommit)}</p>
				</div>
			</div>
		</div>
	</div>
</div>