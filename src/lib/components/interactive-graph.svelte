<script lang="ts">
	import type { Branch, Commit } from '$lib/types';
	import { buildCommitGraph, calculateLayout } from '$lib/d3-graph';
	import { fade } from 'svelte/transition';
	import { browser } from '$app/environment';

	interface Props {
		commits: Commit[];
		branches: Branch[];
	}

	let { commits, branches } = $props();

	// Component State
	let svgElement: SVGSVGElement | undefined = $state();
	let selectedNodeId: string |
		null = $state(null);
	let zoomLevel = $state(1);
	let panX = $state(0);
	let panY = $state(0);
	let positionedLayout = $state({ nodes: [], links: [], offsetX: 0, offsetY: 0 });
	// --- Reactive Computations ---
	const baseGraph = $derived(buildCommitGraph(commits.slice(0, 150), branches));
	$effect(() => {
		if (browser && svgElement && baseGraph.nodes.length > 0) {
			const { width, height } = svgElement.getBoundingClientRect();
			const { nodes, graphWidth } = calculateLayout(baseGraph.nodes, baseGraph.links, width, height);
			const offsetX = (width - graphWidth) / 2;
			const offsetY = 50;
			positionedLayout = { ...baseGraph, nodes, offsetX, offsetY };
		}
	});
	const selectedNodeData = $derived(
		selectedNodeId ? commits.find((c) => c.hash === selectedNodeId) : null
	);
	const branchColors = $derived.by(() => {
		const colors = [
			'#3b82f6', '#ef4444', '#22c55e', '#f97316',
			'#8b5cf6', '#d946ef', '#14b8a6', '#f59e0b'
		];
		const branchColorMap = new Map<string, string>();
		let colorIndex = 0;
		branches.forEach((branch) => {
			if (!branchColorMap.has(branch.name)) {
				branchColorMap.set(branch.name, colors[colorIndex % colors.length]);
				colorIndex++;
			}
		});
		return branchColorMap;
	});
	// --- Interaction Handlers ---
	function handleNodeClick(nodeId: string) {
		selectedNodeId = selectedNodeId === nodeId ? null : nodeId;
	}

	function handleZoom(direction: 'in' | 'out') {
		zoomLevel = direction === 'in' ? Math.min(zoomLevel + 0.2, 3) : Math.max(zoomLevel - 0.2, 0.5);
	}

	function handleReset() {
		zoomLevel = 1;
		panX = 0;
		panY = 0;
		selectedNodeId = null;
	}

	function handleMouseDown(e: MouseEvent) {
		if (e.button !== 0) return;
		const startX = e.clientX / zoomLevel;
		const startY = e.clientY / zoomLevel;
		const startPanX = panX;
		const startPanY = panY;

		function handleMouseMove(moveEvent: MouseEvent) {
			panX = startPanX + (moveEvent.clientX / zoomLevel - startX);
			panY = startPanY + (moveEvent.clientY / zoomLevel - startY);
		}

		function handleMouseUp() {
			window.removeEventListener('mousemove', handleMouseMove);
			window.removeEventListener('mouseup', handleMouseUp);
		}

		window.addEventListener('mousemove', handleMouseMove);
		window.addEventListener('mouseup', handleMouseUp);
	}

	function getPath(source: { x: number; y: number }, target: { x: number; y: number }) {
		const dx = target.x - source.x;
		const dy = target.y - source.y;
		return `M${source.x},${source.y} C${source.x},${source.y + dy / 2} ${target.x},${target.y - dy / 2} ${target.x},${target.y}`;
	}
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-4 mb-4">
		<h3 class="text-lg font-semibold">Interactive Commit Graph</h3>
		<div class="flex gap-2">
			<button
				onclick={() => handleZoom('in')}
				class="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-sm font-medium text-secondary-foreground hover:bg-muted focus-ring"
				title="Zoom in">+</button
			>
			<button
				onclick={() => handleZoom('out')}
				class="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-sm font-medium text-secondary-foreground hover:bg-muted focus-ring"
				title="Zoom out">−</button
			>
			<button
				onclick={handleReset}
				class="inline-flex h-9 items-center justify-center rounded-md bg-secondary px-4 text-sm font-medium text-secondary-foreground hover:bg-muted focus-ring"
				>Reset</button
			>
		</div>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
		<div class="lg:col-span-3">
			<div
				class="h-[600px] w-full overflow-hidden rounded-lg border border-border bg-card/50"
				onmousedown={handleMouseDown}
				style="
					--pan-x: {positionedLayout.offsetX + panX}px; 
					--pan-y: {positionedLayout.offsetY + panY}px; 
					--zoom: {zoomLevel};
				"
			>
				<svg bind:this={svgElement} class="h-full w-full cursor-grab active:cursor-grabbing">
					<defs>
						<marker
							id="arrowhead"
							viewBox="-10 -5 10 10"
							refX="-2"
							refY="0"
							markerWidth="8"
							markerHeight="8"
							orient="auto-start-reverse"
						>
							<path d="M -10 -5 L 0 0 L -10 5 z" class="fill-border" />
						</marker>
					</defs>
					{#if positionedLayout.nodes.length > 0}
						<g
							style="transform: translate(var(--pan-x), var(--pan-y)) scale(var(--zoom));"
							class="transform-group"
						>
							<g class="links">
								{#each positionedLayout.links as link (link.source + '-' + link.target)}
									{@const sourceNode = positionedLayout.nodes.find((n) => n.id === link.source)}
									{@const targetNode = positionedLayout.nodes.find((n) => n.id === link.target)}
									{#if sourceNode?.x && sourceNode.y && targetNode?.x && targetNode.y}
										<path
											d={getPath({ x: sourceNode.x, y: sourceNode.y }, { x: targetNode.x, y: targetNode.y })}
											class="stroke-border"
											stroke-width="2"
											fill="none"
											marker-start="url(#arrowhead)"
										/>
									{/if}
								{/each}
							</g>
							<g class="nodes">
								{#each positionedLayout.nodes as node (node.id)}
									{@const commit = commits.find((c) => c.hash === node.id)}
									{@const isMerge = (commit?.parents.length ?? 0) > 1}
									<g
										class="node-group cursor-pointer"
										onclick={() => handleNodeClick(node.id)}
										style="transform: translate({node.x}px, {node.y}px);"
									>
										{#if isMerge}
											<rect
												x="-8" y="-8" width="16" height="16" rx="3"
												style="fill: {node.branch ?
													branchColors.get(node.branch) : 'hsl(var(--muted-foreground))'};"
												class="node-shape stroke-background stroke-2 {selectedNodeId === node.id ? 'selected' : ''}"
											/>
										{:else}
											<circle
												r="8"
												style="fill: {node.branch ?
													branchColors.get(node.branch) : 'hsl(var(--muted-foreground))'};"
												class="node-shape stroke-background stroke-2 {selectedNodeId === node.id ? 'selected' : ''}"
											/>
										{/if}
										<text x="0" y={28} class="commit-label" text-anchor="middle">
											{commit?.message.split('\n')[0].slice(0, 25) || node.id.slice(0, 7)}{#if (commit?.message.split('\n')[0].length || 0) > 25}...{/if}
										</text>
									</g>
								{/each}
							</g>
						</g>
					{/if}
				</svg>
			</div>
		</div>

		<div class="lg:col-span-2 h-[600px] overflow-y-auto rounded-lg border border-border bg-card/50 p-4">
			{#if selectedNodeData}
				<div class="space-y-4" transition:fade>
					<div>
						<p class="text-xs uppercase tracking-wide text-muted-foreground">Commit</p>
						<p class="break-all font-mono text-sm text-primary">{selectedNodeData.hash}</p>
					</div>
					<div>
						<p class="text-xs uppercase tracking-wide text-muted-foreground">Author</p>
						<p class="text-sm">
							{selectedNodeData.author}
							<span class="text-muted-foreground">&lt;{selectedNodeData.email}&gt;</span>
						</p>
					</div>
					<div>
						<p class="text-xs uppercase tracking-wide text-muted-foreground">Date</p>
						<p class="text-sm">{new Date(selectedNodeData.date).toLocaleString()}</p>
					</div>
					<div>
						<p class="text-xs uppercase tracking-wide text-muted-foreground">Message</p>
						<p class="whitespace-pre-wrap text-sm">{selectedNodeData.message}</p>
					</div>
					{#if selectedNodeData.files.length > 0}
						<div>
							<p class="text-xs uppercase tracking-wide text-muted-foreground">
								Files Changed ({selectedNodeData.files.length})
							</p>
							<div class="mt-2 max-h-48 space-y-1 overflow-y-auto rounded border border-border bg-background/50 p-2 pr-2">
								{#each selectedNodeData.files as file}
									<div class="flex items-center justify-between font-mono text-xs">
										<span class="truncate text-muted-foreground/80" title={file.path}>{file.path}</span>
										<div class="ml-2 flex-shrink-0">
											<span class="text-green-500">+{file.additions}</span>
											<span class="ml-2 text-red-500">-{file.deletions}</span>
										</div>
									</div>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{:else}
				<div class="flex h-full flex-col 
					items-center justify-center text-center text-sm text-muted-foreground" transition:fade>
					<svg xmlns="http://www.w3.org/2000/svg" class="mb-4 h-10 w-10" fill="none" stroke="currentColor" aria-hidden="true" viewBox="0 0 512 512" stroke-width="32">
						<path stroke-linecap="round" stroke-linejoin="round" d="M112 96a48 48 0 1096 0 48 48 0 10-96 0zm0 320a48 48 0 1096 0 48 48 0 10-96 0zM160 368V144m192-32a48 48 0 100 96 48 48 0 100-96zm0 48c0 128-192 48-192 160"></path>
					</svg>

					<p class="font-semibold">Graph Details</p>
					<p class="mt-1">
						Displaying {positionedLayout.nodes.length} commits.
						Click a node to view its details.
					</p>
				</div>
			{/if}
		</div>
	</div>

	<p class="text-xs text-muted-foreground">
		Click a node to view details • Left-click and drag to pan • Use +/− to zoom • Showing first 150
		commits
	</p>
</div>

<style>
	/* Add transition to the new CSS variable-based transform group */
	.transform-group {
		transition: transform 0.2s ease-out;
	}
	
	.node-group .node-shape {
		transition: all 0.2s ease-out;
	}
	.node-group:hover .node-shape {
		transform: scale(1.5);
		stroke-width: 3;
	}
	.node-group .node-shape.selected {
		transform: scale(1.8);
		stroke-width: 4;
		stroke: hsl(var(--primary));
	}
	.commit-label {
		font-size: 12px;
		font-weight: 500;
		fill: hsl(var(--foreground));
		paint-order: stroke;
		stroke: hsl(var(--card));
		stroke-width: 3.5px;
		stroke-linecap: butt;
		stroke-linejoin: miter;
		pointer-events: none;
		transition: all 0.2s ease-out;
	}
	.node-group:hover .commit-label {
		font-weight: 700;
		fill: hsl(var(--primary));
	}
</style>