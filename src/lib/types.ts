export interface FileChange {
	path: string;
	additions: number;
	deletions: number;
}

export interface Commit {
	hash: string;
	author: string;
	email: string;
	date: string;
	message: string;
	parents: string[];
	filesChanged: number;
	additions: number;
	deletions: number;
	files: FileChange[]; // <-- ADD THIS LINE
}

export interface Branch {
	name: string;
	commit: string;
	isHead: boolean;
	commitsAhead: number;
	commitsBehind: number;
	lastCommitDate: string;
}

export interface Contributor {
	name: string;
	email: string;
	commits: number;
	additions: number;
	deletions: number;
}

// --- NEW INTERFACE ---
export interface FileTypeStat {
	extension: string;
	count: number;
	additions: number;
	deletions: number;
}
// --- END NEW INTERFACE ---


export interface RepositoryData {
	name: string;
	url: string;
	/** Optional: short repository description (if available from analysis) */
	description?: string;
	/** Optional: star count if fetched */
	stars?: number;
	/** Optional: license string if available */
	license?: string | null;
	commits: Commit[];
	branches: Branch[];
	contributors: Contributor[];
	totalCommits: number;
	totalBranches: number;
	firstCommit: string;
	lastCommit: string;
}