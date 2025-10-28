<script lang="ts">
	import { filters, updateFilter, resetFilters, COMMIT_TYPES } from '$lib/stores/filters';
	import type { Commit } from '$lib/types';
	import type { CommitType } from '$lib/stores/filters';

	interface Props {
		commits?: Commit[];
	}

	let { commits = [] } = $props();
	let isExpanded = $state(false);
	// --- NEW STATE ---
	let selectedDateRangePreset = $state<'none' | 'week' | 'month' | 'year'>('none');
	// --- END NEW STATE ---

	const contributors = $derived.by(() => {
		const unique = new Set(commits.map(c => c.author));
		return Array.from(unique).sort();
	});

	function toggleCommitType(type: CommitType) {
		filters.update(f => {
			const updated = [...f.commitTypeFilter];
			const index = updated.indexOf(type);
			if (index > -1) {
				updated.splice(index, 1);
			} else {
				updated.push(type);
			}
			// Cast needed because the compiler can't strictly prove array contents match the type
			return { ...f, commitTypeFilter: updated as CommitType[] };
		});
	}

	function toggleContributor(name: string) {
		filters.update(f => {
			const updated = [...f.contributorFilter];
			const index = updated.indexOf(name);
			if (index > -1) {
				updated.splice(index, 1);
			} else {
				updated.push(name);
			}
			return { ...f, contributorFilter: updated };
		});
	}

	// --- NEW FUNCTION: handlePresetChange ---
	function formatDate(date: Date): string {
		const y = date.getFullYear();
		const m = String(date.getMonth() + 1).padStart(2, '0');
		const d = String(date.getDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}

	function handlePresetChange(preset: typeof selectedDateRangePreset) {
		selectedDateRangePreset = preset;

		if (preset === 'none') {
			updateFilter('dateRange', { start: null, end: null });
			return;
		}

		const now = new Date();
		const start = new Date(now);

		switch (preset) {
			case 'week':
				start.setDate(now.getDate() - 7);
				break;
			case 'month':
				start.setMonth(now.getMonth() - 1);
				break;
			case 'year':
				start.setFullYear(now.getFullYear() - 1);
				break;
		}

		updateFilter('dateRange', {
			start: formatDate(start),
			end: formatDate(now)
		});
	}
	// --- END NEW FUNCTION ---

	function handleReset() {
		resetFilters();
		isExpanded = false;
		selectedDateRangePreset = 'none'; // Reset preset state
	}

	// Watch for manual date input change to reset the preset state
	$effect(() => {
		const isManualInput = $filters.dateRange.start !== formatDate(new Date()) && $filters.dateRange.end !== formatDate(new Date());

		if (($filters.dateRange.start || $filters.dateRange.end) && isManualInput && selectedDateRangePreset !== 'none') {
			selectedDateRangePreset = 'none';
		}
	});
</script>

<div class="space-y-4">
	<div class="flex items-center gap-2">
		<div class="flex-1 relative">
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				aria-hidden="true"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
				/>
			</svg>
			<input
				type="text"
				placeholder="Search commits, authors, hashes..."
				value={$filters.searchQuery}
				onchange={(e) => updateFilter('searchQuery', e.currentTarget.value)}
				class="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus-ring transition-smooth"
				aria-label="Search commits"
			/>
		</div>
		<button
			onclick={() => (isExpanded = !isExpanded)}
			class="inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 px-4 py-2 gap-2"
			aria-expanded={isExpanded}
			aria-label="Toggle advanced filters"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				class="h-5 w-5"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				aria-hidden="true"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 
6.586V4z"
				/>
			</svg>
			Filters
		</button>
	</div>

	{#if isExpanded}
		<div class="rounded-lg border border-border bg-card p-4 space-y-4 animate-slideDown">
			<div class="space-y-2">
				<label for="date-range-start" class="text-sm font-medium text-foreground">Date Range</label>
				
				<div class="flex gap-2 mb-2">
					{#each ['week', 'month', 'year'] as preset}
						<button
							onclick={() => handlePresetChange(preset as any)}
							class="flex-1 px-3 py-1 rounded-lg text-xs font-medium transition-smooth {selectedDateRangePreset === preset
								? 'bg-primary text-primary-foreground'
								: 'bg-muted text-muted-foreground hover:bg-muted/80'}"
						>
							Last {preset === 'week' ? '7 Days' : preset === 'month' ? '30 Days' : 'Year'}
						</button>
					{/each}
					<button
						onclick={() => handlePresetChange('none')}
						class="flex-1 px-3 py-1 rounded-lg text-xs font-medium transition-smooth {selectedDateRangePreset === 'none'
							? 'bg-secondary text-secondary-foreground'
							: 'bg-muted text-muted-foreground hover:bg-muted/80'}"
					>
						Clear
					</button>
				</div>
				<div class="flex gap-2">
					<input
						id="date-range-start"
						type="date"
						value={$filters.dateRange.start ||
							''}
						onchange={(e) => {
							updateFilter('dateRange', {
								...$filters.dateRange,
								start: e.currentTarget.value || null
							});
							selectedDateRangePreset = 'none'; // Manual input clears preset
						}}
						class="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Start date"
					/>
					<input
						id="date-range-end"
						type="date"
						value={$filters.dateRange.end ||
							''}
						onchange={(e) => {
							updateFilter('dateRange', {
								...$filters.dateRange,
								end: e.currentTarget.value || null
							});
							selectedDateRangePreset = 'none'; // Manual input clears preset
						}}
						class="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="End date"
					/>
				</div>
			</div>

			<div class="space-y-2">
				<label for="min-commits" class="text-sm font-medium text-foreground">
					Code Change Filter (Lines)
				</label>
				<div class="flex gap-2">
					<input
						id="min-commits"
						type="number"
						min="0"
						value={$filters.minCommits === Number.POSITIVE_INFINITY ? 0 : $filters.minCommits}
						onchange={(e) =>
							updateFilter('minCommits', parseInt(e.currentTarget.value) || 0)}
						placeholder="Min Lines Changed"
						class="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Minimum lines changed"
					/>
					<input
						id="max-commits"
						type="number"
						min="0"
						value={$filters.maxCommits === Number.POSITIVE_INFINITY ? '' : $filters.maxCommits}
						onchange={(e) =>
							updateFilter(
								'maxCommits',
								parseInt(e.currentTarget.value) || Number.POSITIVE_INFINITY
							)}
						placeholder="Max Lines Changed"
						class="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Maximum lines changed"
					/>
				</div>
				<p class="text-xs text-muted-foreground">Filters by total additions + deletions. Leave max blank for no limit.</p>
			</div>
			<div class="grid grid-cols-2 gap-4">
				<div class="space-y-2">
					<label for="sort-by" class="text-sm font-medium text-foreground">Sort By</label>
					<select
						id="sort-by"
						value={$filters.sortBy}
						onchange={(e) => updateFilter('sortBy', e.currentTarget.value as any)}
						class="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Sort by"
					>
						<option value="date">Date</option>
						<option value="commits">Files Changed</option>
						<option value="additions">Additions</option>
						<option value="deletions">Deletions</option>
						<option value="name">Author Name</option>
					</select>
				</div>
				<div class="space-y-2">
					<label for="sort-order" class="text-sm font-medium text-foreground">Order</label>
					<select
						id="sort-order"
						value={$filters.sortOrder}
						onchange={(e) => updateFilter('sortOrder', e.currentTarget.value as any)}
						class="w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Sort order"
					>
						<option value="desc">Descending</option>
						<option value="asc">Ascending</option>
					</select>
				</div>
			</div>

			<div class="space-y-2">
				<label class="text-sm font-medium text-foreground">Commit Type</label>
				<div class="flex flex-wrap gap-2">
					{#each COMMIT_TYPES as commitType}
						<label class="inline-flex items-center gap-2 cursor-pointer bg-muted/30 hover:bg-muted/50 p-1.5 rounded-lg transition-smooth">
							<input
								type="checkbox"
								checked={$filters.commitTypeFilter.includes(commitType)}
								onchange={() => toggleCommitType(commitType)}
								class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
								aria-label={`Filter by commit type: ${commitType}`}
							/>
							<span class="text-xs font-mono text-foreground uppercase">{commitType}</span>
						</label>
					{/each}
				</div>
				<p class="text-xs text-muted-foreground">Filters by Conventional Commit prefixes (e.g., feat, fix).</p>
			</div>
			{#if contributors.length > 0}
				<div class="space-y-2">
					<label class="text-sm font-medium text-foreground">Contributors</label>
					<div class="max-h-40 overflow-y-auto space-y-1 border border-border rounded-lg p-2 bg-muted/30">
						{#each contributors as contributor}
							<label class="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-1 rounded 
transition-smooth">
								<input
									type="checkbox"
									checked={$filters.contributorFilter.includes(contributor)}
									onchange={() => toggleContributor(contributor)}
									class="w-4 h-4 rounded border-border bg-card cursor-pointer focus-ring"
									aria-label={`Filter by ${contributor}`}
								/>
								<span class="text-sm text-foreground">{contributor}</span>
							</label>
						{/each}
					</div>
				</div>
			{/if}

			<div class="flex gap-2 pt-2">
				<button
					onclick={handleReset}
					class="flex-1 inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-muted transition-smooth h-10 px-4 py-2"
				>
					Reset Filters
				</button>
				<button
					onclick={() => (isExpanded = false)}
					class="flex-1 inline-flex items-center justify-center rounded-lg text-sm font-medium focus-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth h-10 px-4 py-2"
				>
					Apply
				</button>
			</div>
		</div>
	{/if}
</div>