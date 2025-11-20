import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { jobStore } from '@/lib/store';
import { runGenerationPipeline } from '@/lib/pipeline';
import { LogoGenerationInput } from '@/lib/types';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { brandDescription, stylePreset, referenceImages } = body;

        if (!brandDescription) {
            return NextResponse.json({ error: 'Brand description is required' }, { status: 400 });
        }

        const jobId = uuidv4();
        const input: LogoGenerationInput = {
            brandDescription,
            stylePreset: stylePreset || 'modern',
            referenceImages: referenceImages || []
        };

        // Initialize job
        jobStore.set(jobId, {
            id: jobId,
            status: 'queued',
            progress: 0
        });

        // Start pipeline asynchronously
        // We don't await this, so the response is immediate
        runGenerationPipeline(input, jobId, (updates) => {
            jobStore.update(jobId, updates);
        });

        return NextResponse.json({
            jobId,
            statusUrl: `/api/v1/job/${jobId}`
        }, { status: 202 });

    } catch (error) {
        console.error('Generate API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
