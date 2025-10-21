import type { Commit } from '$lib/types';
import * as dagre from 'dagre';

export interface GraphNode {
	id: string;
	label: string;
	author: string;
	date: string;
	message: string;
	x?: number;
	y?: number;
}

export interface GraphLink {
	source: string;
	target: string;
}

export function buildCommitGraph(commits: Commit[]): { nodes: GraphNode[]; links: GraphLink[] } {
	const nodes: GraphNode[] = commits.map((commit) => ({
		id: commit.hash,
		label: commit.hash.substring(0, 7),
		author: commit.author,
		date: commit.date,
		message: commit.message
	}));

	const links: GraphLink[] = [];
	const commitMap = new Map(commits.map((c) => [c.hash, c]));

	commits.forEach((commit) => {
		commit.parents.forEach((parentHash) => {
			if (commitMap.has(parentHash)) {
				links.push({
					source: commit.hash,
					target: parentHash
				});
			}
		});
	});

	return { nodes, links };
}

export function calculateLayout(
	nodes: GraphNode[],
	links: GraphLink[],
	width: number,
	height: number
): GraphNode[] {
	// Create a new directed graph
	const g = new dagre.graphlib.Graph();

	// Set an object for the graph label
	g.setGraph({
		rankdir: 'TB', // Top-to-Bottom layout
		nodesep: 15, // Horizontal separation
		ranksep: 50 // Vertical separation
	});

	// Default to assigning a new object as a label for each edge.
	g.setDefaultEdgeLabel(() => ({}));

	// Add nodes to the graph. The first argument is the node id. The second is
	// metadata about the node. In this case we're going with just the node
	// label.
	nodes.forEach((node) => {
		g.setNode(node.id, { label: node.label, width: 20, height: 20 });
	});

	// Add edges to the graph. The direction is important for layout.
	// We want to draw from parent to child, so the source is the parent.
	links.forEach((link) => {
		g.setEdge(link.target, link.source);
	});

	// Calculate the layout
	dagre.layout(g);

	// Apply the calculated layout positions back to our nodes
	return nodes.map((node) => {
		const nodeWithPosition = g.node(node.id);
		return { ...node, x: nodeWithPosition.x, y: nodeWithPosition.y };
	});
}
