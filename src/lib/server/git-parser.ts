import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { Commit, Branch, Contributor, RepositoryData, FileChange } from '$lib/types';

// Define a type for the progress callback function
type ProgressCallback = (progress: number, stage: string) => void;

export async function analyzeRepository(
	repoUrl: string,
	onProgress: ProgressCallback
): Promise<RepositoryData> {
	const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'git-viz-'));

	try {
		onProgress(5, 'Cloning repository...');
		console.log(`Cloning repository: ${repoUrl}`);
		execSync(`git clone --depth 500 "${repoUrl}" "${tempDir}"`, {
			stdio: 'pipe',
			timeout: 90000 // 90 seconds timeout for cloning
		});

		const repoName = repoUrl.split('/').pop()?.replace('.git', '') || 'repository';

		onProgress(35, 'Parsing commits...');
		const commits = getCommits(tempDir);

		onProgress(65, 'Analyzing branches...');
		const branches = getBranches(tempDir, commits);

		onProgress(85, 'Analyzing contributors...');
		const contributors = getContributors(tempDir, commits);

		onProgress(95, 'Finalizing...');
		return {
			name: repoName,
			url: repoUrl,
			commits,
			branches,
			contributors,
			totalCommits: commits.length,
			totalBranches: branches.length,
			firstCommit: commits[commits.length - 1]?.date || '',
			lastCommit: commits[0]?.date || ''
		};
	} catch (error) {
		console.error('Error analyzing repository:', error);
		if (error instanceof Error && (error.message.includes('not found') || error.message.includes('does not exist'))) {
			throw new Error('Repository not found. Check the URL and ensure it is public.');
		}
		if (error instanceof Error && error.message.includes('timed out')) {
			throw new Error('Repository is too large and timed out during cloning.');
		}
		throw new Error(
			`Failed to analyze repository: ${error instanceof Error ? error.message : 'Unknown error'}`
		);
	} finally {
		fs.rmSync(tempDir, { recursive: true, force: true });
	}
}

// The rest of the functions (getCommits, getBranches, getContributors) remain the same as the last step.
// Make sure you have the version of these functions from the previous "done" step.

function getCommits(repoPath: string): Commit[] {
	try {
		const output = execSync(
			`git log --pretty=format:"%H|%an|%ae|%aI|%s|%P" --numstat --all --no-renames`,
			{
				cwd: repoPath,
				encoding: 'utf-8',
				maxBuffer: 20 * 1024 * 1024 // Increased buffer size
			}
		);

		const commits: Commit[] = [];
		const lines = output.split('\n');
		let i = 0;

		while (i < lines.length) {
			const line = lines[i]?.trim();
			if (!line) {
				i++;
				continue;
			}

			if (line.includes('|')) {
				const [hash, author, email, date, message, parentsStr] = line.split('|');
				const parents = parentsStr ? parentsStr.split(' ').filter((p) => p) : [];

				let filesChanged = 0;
				let additions = 0;
				let deletions = 0;
				const files: FileChange[] = [];

				i++;
				while (i < lines.length && lines[i]?.trim()) {
					const statLine = lines[i].trim();
					if (statLine.includes('|')) {
						break;
					}

					const parts = statLine.split('\t');
					if (parts.length === 3) {
						const add = parseInt(parts[0], 10);
						const del = parseInt(parts[1], 10);
						if (!isNaN(add) && !isNaN(del)) {
							filesChanged++;
							additions += add;
							deletions += del;
							files.push({
								path: parts[2],
								additions: add,
								deletions: del
							});
						}
					}
					i++;
				}

				commits.push({
					hash,
					author,
					email,
					date,
					message,
					parents,
					filesChanged,
					additions,
					deletions,
					files
				});
			} else {
				i++;
			}
		}

		return commits.slice(0, 500);
	} catch (error) {
		console.error('Error getting commits:', error);
		return [];
	}
}

function getBranches(repoPath: string, commits: Commit[]): Branch[] {
	try {
		const mainCommitHashes = new Set(commits.map(c => c.hash));

		const output = execSync(
			`git branch -a --format="%(refname:short)|%(objectname)|%(if)%(HEAD)%(then)true%(else)false%(end)|%(committerdate:iso)"`,
			{ cwd: repoPath, encoding: 'utf-8' }
		);

		let branches: Branch[] = output
			.split('\n')
			.filter((line) => line.trim())
			.map((line) => {
				const [name, commit, isHead, lastCommitDate] = line.split('|');
				return {
					name: name.replace('remotes/origin/', ''), // Clean up remote branches
					commit,
					isHead: isHead === 'true',
					commitsAhead: 0,
					commitsBehind: 0,
					lastCommitDate: lastCommitDate || new Date().toISOString()
				};
			});

		const branchMap = new Map<string, Branch>();
		branches.forEach(branch => {
			if (!branchMap.has(branch.name) || branch.isHead) {
				branchMap.set(branch.name, branch);
			}
		});
		branches = Array.from(branchMap.values());


		const mainBranch = branches.find((b) => b.name === 'main' || b.name === 'master');
		if (mainBranch) {
			branches.forEach((branch) => {
				if (branch.name !== mainBranch.name && mainCommitHashes.has(branch.commit)) {
					try {
						const aheadOutput = execSync(`git rev-list --count ${mainBranch.commit}..${branch.commit}`, {
							cwd: repoPath,
							encoding: 'utf-8'
						});
						branch.commitsAhead = parseInt(aheadOutput.trim(), 10) || 0;

						const behindOutput = execSync(`git rev-list --count ${branch.commit}..${mainBranch.commit}`, {
							cwd: repoPath,
							encoding: 'utf-8'
						});
						branch.commitsBehind = parseInt(behindOutput.trim(), 10) || 0;
					} catch (e) {
						branch.commitsAhead = 0;
						branch.commitsBehind = 0;
					}
				}
			});
		}

		return branches.filter(b => !b.name.includes('HEAD'));
	} catch (error) {
		console.error('Error getting branches:', error);
		return [];
	}
}


function getContributors(repoPath: string, commits: Commit[]): Contributor[] {
	const contributors = new Map<string, Contributor>();

	commits.forEach(commit => {
		let contributor = contributors.get(commit.email);
		if (!contributor) {
			contributor = {
				name: commit.author,
				email: commit.email,
				commits: 0,
				additions: 0,
				deletions: 0
			};
			contributors.set(commit.email, contributor);
		}

		contributor.commits++;
		contributor.additions += commit.additions;
		contributor.deletions += commit.deletions;
	});


	return Array.from(contributors.values()).sort((a, b) => b.commits - a.commits);
}
