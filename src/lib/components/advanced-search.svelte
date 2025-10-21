<script lang="ts">
	import { filters, updateFilter, resetFilters } from '$lib/stores/filters';
	import type { Commit } from '$lib/types';

	interface Props {
		commits?: Commit[];
	}

	let { commits = [] } = $props();
	let isExpanded = $state(false);

	const contributors = $derived.by(() => {
		const unique = new Set(commits.map(c => c.author));
		return Array.from(unique).sort();
	});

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

	function handleReset() {
		resetFilters();
		isExpanded = false;
	}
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
					d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
				/>
			</svg>
			Filters
		</button>
	</div>

	{#if isExpanded}
		<div class="rounded-lg border border-border bg-card p-4 space-y-4 animate-slideDown">
			<!-- Date Range Filter -->
			<div class="space-y-2">
				<label for="date-range-start" class="text-sm font-medium text-foreground">Date Range</label>
				<div class="flex gap-2">
					<input
						id="date-range-start"
						type="date"
						value={$filters.dateRange.start || ''}
						onchange={(e) =>
							updateFilter('dateRange', {
								...$filters.dateRange,
								start: e.currentTarget.value || null
							})}
						class="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="Start date"
					/>
					<input
						id="date-range-end"
						type="date"
						value={$filters.dateRange.end || ''}
						onchange={(e) =>
							updateFilter('dateRange', {
								...$filters.dateRange,
								end: e.currentTarget.value || null
							})}
						class="flex-1 px-3 py-2 rounded-lg border border-border bg-card text-foreground focus-ring transition-smooth"
						aria-label="End date"
					/>
				</div>
			</div>

			<!-- Sort Options -->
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

			<!-- Contributor Filter -->
			{#if contributors.length > 0}
				<div class="space-y-2">
					<label class="text-sm font-medium text-foreground">Contributors</label>
					<div class="max-h-40 overflow-y-auto space-y-1 border border-border rounded-lg p-2 bg-muted/30">
						{#each contributors as contributor}
							<label class="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-1 rounded transition-smooth">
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

			<!-- Action Buttons -->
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
