import type { Commit, Branch } from '$lib/types';
import * as dagre from 'dagre';

export interface GraphNode {
	id: string;
	label: string;
	author: string;
	date: string;
	message: string;
	x?: number;
	y?: number;
	branch?: string;
}

export interface GraphLink {
	source: string;
	target: string;
}

export function buildCommitGraph(
	commits: Commit[],
	branches: Branch[]
): { nodes: GraphNode[]; links: GraphLink[] } {
	const nodes: GraphNode[] = commits.map((commit) => ({
		id: commit.hash,
		label: commit.hash.substring(0, 7),
		author: commit.author,
		date: commit.date,
		message: commit.message
	}));

	const links: GraphLink[] = [];
	const commitMap = new Map(commits.map((c) => [c.hash, c]));

	// Assign branches to commits
	const branchHeads = new Map<string, string>();
	branches.forEach((branch) => {
		branchHeads.set(branch.commit, branch.name);
	});

	const commitToBranch = new Map<string, string>();
	commits.forEach((commit) => {
		if (branchHeads.has(commit.hash)) {
			commitToBranch.set(commit.hash, branchHeads.get(commit.hash)!);
		}
	});

	commits.forEach((commit) => {
		let currentCommit = commit;
		let branch = commitToBranch.get(currentCommit.hash);
		while (currentCommit && !branch) {
			const parent = currentCommit.parents[0];
			if (commitMap.has(parent)) {
				currentCommit = commitMap.get(parent)!;
				branch = commitToBranch.get(currentCommit.hash);
			} else {
				break;
			}
		}
		if (branch) {
			const node = nodes.find((n) => n.id === commit.hash);
			if (node) {
				node.branch = branch;
			}
		}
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

/**
 * Calculates node positions using Dagre layout algorithm.
 * @returns An object containing the positioned nodes and the overall graph dimensions.
 */
export function calculateLayout(
	nodes: GraphNode[],
	links: GraphLink[],
	width: number,
	height: number
): { nodes: GraphNode[]; graphWidth: number; graphHeight: number } {
	const g = new dagre.graphlib.Graph();

	g.setGraph({
		rankdir: 'TB', // Top-to-Bottom layout
		nodesep: 25, // Horizontal separation
		ranksep: 80 // Vertical separation (increased for readability)
	});

	g.setDefaultEdgeLabel(() => ({}));

	nodes.forEach((node) => {
		g.setNode(node.id, { label: node.label, width: 30, height: 30 });
	});

	links.forEach((link) => {
		// Edges go from parent to child to flow downwards
		g.setEdge(link.target, link.source);
	});

	dagre.layout(g);

	const graphLayout = g.graph();
	const graphWidth = graphLayout.width || 0;
	const graphHeight = graphLayout.height || 0;

	const positionedNodes = nodes.map((node) => {
		const nodeWithPosition = g.node(node.id);
		return { ...node, x: nodeWithPosition.x, y: nodeWithPosition.y };
	});

	return { nodes: positionedNodes, graphWidth, graphHeight };
}