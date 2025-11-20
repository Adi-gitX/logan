import { JobStatus } from './types';

// Simple in-memory store for MVP
// In production, use Redis or a database
// Use globalThis to persist across hot reloads in dev mode
const globalForJobs = globalThis as unknown as { jobStore: Record<string, JobStatus> };

if (!globalForJobs.jobStore) {
    globalForJobs.jobStore = {};
}

const jobs = globalForJobs.jobStore;

export const jobStore = {
    get: (id: string) => {
        console.log(`[JobStore] Getting job ${id}, exists: ${!!jobs[id]}`);
        return jobs[id];
    },
    set: (id: string, status: JobStatus) => {
        jobs[id] = status;
        console.log(`[JobStore] Set job ${id}, status: ${status.status}, total jobs: ${Object.keys(jobs).length}`);
    },
    update: (id: string, updates: Partial<JobStatus>) => {
        if (jobs[id]) {
            jobs[id] = { ...jobs[id], ...updates };
            console.log(`[JobStore] Updated job ${id}, status: ${jobs[id].status}, progress: ${jobs[id].progress}`);
        } else {
            console.warn(`[JobStore] Tried to update non-existent job ${id}`);
        }
    },
    getAll: () => {
        console.log(`[JobStore] Total jobs in store: ${Object.keys(jobs).length}`);
        return jobs;
    }
};
