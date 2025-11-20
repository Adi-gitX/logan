// Quick test script to verify the pipeline works
import { runGenerationPipeline } from './src/lib/pipeline';
import { LogoGenerationInput } from './src/lib/types';

const testInput: LogoGenerationInput = {
    brandDescription: 'ACS - A modern tech company',
    stylePreset: 'modern',
    referenceImages: []
};

const mockUpdateStatus = (status: any) => {
    console.log('Status update:', JSON.stringify(status, null, 2));
};

runGenerationPipeline(testInput, 'test-job-123', mockUpdateStatus)
    .then(() => {
        console.log('\n✅ Pipeline completed successfully!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n❌ Pipeline failed:', error);
        process.exit(1);
    });
