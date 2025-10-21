<script lang="ts">
	import { onMount } from 'svelte';
	import type { Commit } from '$lib/types';
	import { buildCommitGraph, calculateLayout } from '$lib/d3-graph';

	interface Props {
		commits: Commit[];
	}

	let { commits } = $props();
	let svgElement: SVGSVGElement | null = $state(null);
	let selectedNodeId: string | null = $state(null);
	let zoomLevel = $state(1);
	let panX = $state(0);
	let panY = $state(0);

	let graphData = $derived.by(() => {
		const graph = buildCommitGraph(commits.slice(0, 100)); // Limit to 100 for performance
		if (svgElement) {
			const width = svgElement.clientWidth;
			const height = svgElement.clientHeight;
			const positionedNodes = calculateLayout(graph.nodes, graph.links, width, height);
			return { ...graph, nodes: positionedNodes };
		}
		return graph;
	});

	const selectedNodeData = $derived(
		selectedNodeId ? commits.find((c) => c.hash === selectedNodeId) : null
	);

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
		if (e.button !== 0) return; // Only pan with left click
		const startX = e.clientX;
		const startY = e.clientY;
		const startPanX = panX;
		const startPanY = panY;

		function handleMouseMove(moveEvent: MouseEvent) {
			panX = startPanX + (moveEvent.clientX - startX);
			panY = startPanY + (moveEvent.clientY - startY);
		}

		function handleMouseUp() {
			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
		}

		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
	}
</script>

<div class="space-y-4">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold">Interactive Commit Graph</h3>
		<div class="flex gap-2">
			<button
				onclick={() => handleZoom('in')}
				class="gh-button gh-button-secondary px-3"
			>
				+
			</button>
			<button
				onclick={() => handleZoom('out')}
				class="gh-button gh-button-secondary px-3"
			>
				−
			</button>
			<button
				onclick={handleReset}
				class="gh-button gh-button-secondary"
			>
				Reset
			</button>
		</div>
	</div>

	<div class="grid grid-cols-1 lg:grid-cols-4 gap-4">
		<div class="lg:col-span-3">
			<div
				class="w-full h-96 bg-[hsl(var(--secondary))/0.2] rounded-lg border border-[hsl(var(--border))] overflow-hidden"
				onmousedown={handleMouseDown}
			>
				<svg bind:this={svgElement} class="w-full h-full cursor-grab active:cursor-grabbing">
					<g style="transform: translate({panX}px, {panY}px) scale({zoomLevel}); transition: transform 0.2s;">
						<g class="links">
							{#each graphData.links as link (link.source + '-' + link.target)}
								{@const sourceNode = graphData.nodes.find((n) => n.id === link.source)}
								{@const targetNode = graphData.nodes.find((n) => n.id === link.target)}
								{#if sourceNode && targetNode}
									<line
										x1={sourceNode.x}
										y1={sourceNode.y}
										x2={targetNode.x}
										y2={targetNode.y}
										class="stroke-[hsl(var(--border))]"
										stroke-width="2"
									/>
								{/if}
							{/each}
						</g>

						<g class="nodes">
							{#each graphData.nodes as node (node.id)}
								{@const isMerge = (commits.find(c => c.hash === node.id)?.parents.length ?? 0) > 1}
								<circle
									cx={node.x}
									cy={node.y}
									r={selectedNodeId === node.id ? 8 : 6}
									class="cursor-pointer transition-all stroke-2 {selectedNodeId === node.id
										? 'fill-blue-500 stroke-blue-400'
										: isMerge 
											? 'fill-purple-500 stroke-purple-400 hover:fill-blue-500 hover:stroke-blue-400'
											: 'fill-[hsl(var(--muted-foreground))/0.5] stroke-[hsl(var(--muted-foreground))/0.8] hover:fill-blue-500 hover:stroke-blue-400'}"
									onclick={() => handleNodeClick(node.id)}
								/>
							{/each}
						</g>
					</g>
				</svg>
			</div>
		</div>

		<div class="bg-[hsl(var(--secondary))/0.2] rounded-lg p-4 border border-[hsl(var(--border))] h-96 overflow-y-auto">
			{#if selectedNodeData}
				<div class="space-y-4">
					<div>
						<p class="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Commit</p>
						<p class="text-sm font-mono text-blue-400 break-all">{selectedNodeData.hash.slice(0, 12)}</p>
					</div>
					<div>
						<p class="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Author</p>
						<p class="text-sm">{selectedNodeData.author}</p>
					</div>
					<div>
						<p class="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Message</p>
						<p class="text-sm">{selectedNodeData.message}</p>
					</div>
                    <div>
						<p class="text-xs text-[hsl(var(--muted-foreground))] uppercase tracking-wide">Files Changed ({selectedNodeData.files.length})</p>
						<div class="mt-2 space-y-1 text-xs max-h-40 overflow-y-auto pr-2">
							{#each selectedNodeData.files as file}
								<div class="flex justify-between items-center font-mono">
									<span class="text-[hsl(var(--muted-foreground))/0.8] truncate" title={file.path}>{file.path}</span>
									<div class="flex-shrink-0 ml-2">
										<span class="text-green-400">+{file.additions}</span>
										<span class="text-red-400">-{file.deletions}</span>
									</div>
								</div>
							{/each}
						</div>
					</div>
				</div>
			{:else}
				<div class="flex items-center justify-center h-full text-[hsl(var(--muted-foreground))] text-sm text-center">
					<p>Click a commit node to view details</p>
				</div>
			{/if}
		</div>
	</div>

	<p class="text-xs text-[hsl(var(--muted-foreground))]">Left-click and drag to pan • Use +/− to zoom • Showing first 100 commits</p>
</div>
