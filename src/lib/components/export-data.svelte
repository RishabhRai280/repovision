<script lang="ts">
	import type { RepositoryData } from '$lib/types';

	interface Props {
		data: RepositoryData;
	}

	let { data } = $props();
	let exportFormat = $state<'json' | 'csv' | 'markdown'>('json');

	function exportAsJSON() {
		const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
		downloadFile(blob, `${data.name}-analysis.json`);
	}

	function exportAsCSV() {
		let csv = 'Commit Hash,Author,Date,Message,Additions,Deletions\n';
		data.commits.forEach(commit => {
			const message = commit.message.replace(/"/g, '""');
			csv += `"${commit.hash}","${commit.author}","${commit.date}","${message}",${commit.additions},${commit.deletions}\n`;
		});
		const blob = new Blob([csv], { type: 'text/csv' });
		downloadFile(blob, `${data.name}-commits.csv`);
	}

	function exportAsMarkdown() {
		let md = `# ${data.name} - Repository Analysis\n\n`;
		md += `**URL:** [${data.url}](${data.url})\n\n`;
		md += `## Statistics\n`;
		md += `- Total Commits: ${data.totalCommits}\n`;
		md += `- Total Branches: ${data.totalBranches}\n`;
		md += `- Total Contributors: ${data.contributors.length}\n`;
		md += `- First Commit: ${data.firstCommit}\n`;
		md += `- Last Commit: ${data.lastCommit}\n\n`;

		md += `## Top Contributors\n`;
		data.contributors.slice(0, 10).forEach((contrib, i) => {
			md += `${i + 1}. **${contrib.name}** - ${contrib.commits} commits (+${contrib.additions}/-${contrib.deletions})\n`;
		});

		const blob = new Blob([md], { type: 'text/markdown' });
		downloadFile(blob, `${data.name}-analysis.md`);
	}

	function downloadFile(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		a.click();
		URL.revokeObjectURL(url);
	}

	function handleExport() {
		switch (exportFormat) {
			case 'json':
				exportAsJSON();
				break;
			case 'csv':
				exportAsCSV();
				break;
			case 'markdown':
				exportAsMarkdown();
				break;
		}
	}
</script>

<div class="rounded-lg border border-border bg-card text-card-foreground shadow-sm p-6 animate-slideUp">
	<h3 class="text-lg font-semibold text-foreground mb-4">Export Data</h3>
	<div class="flex flex-col sm:flex-row gap-3">
		<select bind:value={exportFormat} class="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-foreground focus-ring">
			<option value="json">JSON Format</option>
			<option value="csv">CSV Format (Commits)</option>
			<option value="markdown">Markdown Report</option>
		</select>
		<button
			onclick={handleExport}
			class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth h-10 px-4 py-2 gap-2 whitespace-nowrap"
			aria-label="Export data in selected format"
		>
			<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
				<path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
			</svg>
			Export
		</button>
	</div>
</div>
