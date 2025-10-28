import { exec, type ExecOptions } from 'child_process'; // Use async exec
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { Commit, Branch, Contributor, RepositoryData, FileChange } from '$lib/types';

// Define a type for the progress callback function
type ProgressCallback = (progress: number, stage: string) => void;

/**
 * Executes a shell command asynchronously and returns a promise that resolves with the stdout.
 * @param command The shell command to execute.
 * @param options The options for child_process.exec.
 */
function runCommand(command: string, options: ExecOptions = {}): Promise<string> {
	return new Promise((resolve, reject) => {
		exec(command, options, (error, stdout, stderr) => {
			if (error) {
				// Augment the error message with stderr for better debugging
				error.message += `\nStderr: ${stderr.trim()}`;
				return reject(error);
			}
			resolve(stdout);
		});
	});
}

/**
 * Main function to clone and analyze a Git repository.
 * Switches from execSync to async exec.
 */
export async function analyzeRepository(
	repoUrl: string,
	onProgress: ProgressCallback
): Promise<RepositoryData> {
	// Use async version of mkdtemp to avoid blocking if possible, but mkdtempSync is fine here as it's a quick OS call.
	const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'git-viz-'));

	try {
		onProgress(5, 'Cloning repository...');
		console.log(`Cloning repository: ${repoUrl}`);

		// Use async runCommand for cloning
		await runCommand(`git clone --depth 500 "${repoUrl}" "${tempDir}"`, {
			cwd: tempDir,
			timeout: 90000 // 90 seconds timeout for cloning
		});

		const repoName = repoUrl.split('/').pop()?.replace('.git', '') || 'repository';

		onProgress(35, 'Parsing commits...');
		// Await the new async getCommits
		const commits = await getCommits(tempDir);

		onProgress(65, 'Analyzing branches...');
		// Await the new async getBranches
		const branches = await getBranches(tempDir, commits);

		onProgress(85, 'Analyzing contributors...');
		const contributors = getContributors(commits); // Remains sync as it operates on in-memory data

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
		const message = error instanceof Error ? error.message : 'Unknown error';

		if (message.includes('not found') || message.includes('does not exist')) {
			throw new Error('Repository not found. Check the URL and ensure it is public.');
		}
		if (message.includes('timed out')) {
			throw new Error('Repository is too large and timed out during cloning.');
		}
		throw new Error(`Failed to analyze repository: ${message}`);
	} finally {
		// Clean up the temporary directory
		fs.rmSync(tempDir, { recursive: true, force: true });
	}
}

/**
 * Fetches and parses commit data asynchronously.
 */
async function getCommits(repoPath: string): Promise<Commit[]> {
	try {
		// Use async runCommand for git log
		const output = await runCommand(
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
				while (i < lines.length && lines[i]?.trim() && !lines[i].trim().includes('|')) {
					const statLine = lines[i].trim();
					const parts = statLine.split('\t');
					if (parts.length === 3) {
						const add = parseInt(parts[0], 10);
						const del = parseInt(parts[1], 10);
						// Ensure it's a valid change line (not a merge commit's single 'total' line, which is usually empty)
						if (!isNaN(add) && !isNaN(del) && parts[2]) {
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
		// Log and re-throw or return empty array based on desired failure mode
		throw new Error(`Failed to fetch commits: ${error instanceof Error ? error.message : 'Unknown error'}`);
	}
}


/**
 * Fetches and processes branch data asynchronously.
 */
async function getBranches(repoPath: string, commits: Commit[]): Promise<Branch[]> {
	try {
		const mainCommitHashes = new Set(commits.map(c => c.hash));

		// Use async runCommand for git branch
		const output = await runCommand(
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
			// Run the parallel git commands
			const branchPromises = branches.map(async (branch) => {
				if (branch.name !== mainBranch.name && mainCommitHashes.has(branch.commit)) {
					try {
						// Use async runCommand for rev-list --count ahead
						const aheadOutput = await runCommand(`git rev-list --count ${mainBranch.commit}..${branch.commit}`, {
							cwd: repoPath,
							encoding: 'utf-8'
						});
						branch.commitsAhead = parseInt(aheadOutput.trim(), 10) || 0;

						// Use async runCommand for rev-list --count behind
						const behindOutput = await runCommand(`git rev-list --count ${branch.commit}..${mainBranch.commit}`, {
							cwd: repoPath,
							encoding: 'utf-8'
						});
						branch.commitsBehind = parseInt(behindOutput.trim(), 10) || 0;
					} catch (e) {
						// Suppress errors for branch diffing, set to 0
						branch.commitsAhead = 0;
						branch.commitsBehind = 0;
					}
				}
				return branch;
			});

			await Promise.all(branchPromises);
		}

		return branches.filter(b => !b.name.includes('HEAD'));
	} catch (error) {
		console.error('Error getting branches:', error);
		return [];
	}
}


/**
 * Calculates contributor data from commit list. Remains synchronous.
 */
function getContributors(commits: Commit[]): Contributor[] {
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