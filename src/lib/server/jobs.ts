import type { RepositoryData } from '$lib/types';

export type JobStatus = 'pending' | 'cloning' | 'parsing' | 'analyzing' | 'complete' | 'error';

export interface Job {
	id: string;
	status: JobStatus;
	error?: string;
	result?: RepositoryData;
	progress: number;
	stage: string;
}

// In-memory store for jobs. In a real production app, you'd use a database or a service like Redis.
const jobStore = new Map<string, Job>();

export function createJob(id: string): Job {
	const newJob: Job = {
		id,
		status: 'pending',
		progress: 0,
		stage: 'Initializing...'
	};
	jobStore.set(id, newJob);
	return newJob;
}

export function getJob(id: string): Job | undefined {
	return jobStore.get(id);
}

export function updateJob(id: string, updates: Partial<Job>): Job | undefined {
	const job = jobStore.get(id);
	if (job) {
		const updatedJob = { ...job, ...updates };
		jobStore.set(id, updatedJob);
		return updatedJob;
	}
	return undefined;
}

// Simple cleanup for completed/failed jobs after a while
setInterval(() => {
	for (const [id, job] of jobStore.entries()) {
		if (job.status === 'complete' || job.status === 'error') {
			setTimeout(() => jobStore.delete(id), 5 * 60 * 1000); // Remove after 5 minutes
		}
	}
}, 60 * 1000);
