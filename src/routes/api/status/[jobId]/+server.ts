import { json, type RequestHandler } from '@sveltejs/kit';
import { getJob } from '$lib/server/jobs';

/**
 * Handles GET requests to poll the status of a specific job.
 * The client polls this endpoint using the jobId returned from /api/analyze.
 */
export const GET: RequestHandler = async ({ params }) => {
	const jobId = params.jobId;

	if (!jobId) {
		// This should technically never happen due to the route structure, but it's good practice.
		return json({ error: 'Job ID is required' }, { status: 400 });
	}

	const job = getJob(jobId);

	if (!job) {
		// If the job is not found, it might have expired or never existed.
		return json({ error: `Job with ID ${jobId} not found or expired` }, { status: 404 });
	}

	// Successfully return the current job status object
	return json(job);
};