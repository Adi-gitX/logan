import { LogoGenerationInput, JobStatus } from './types';
import { buildConceptPrompt } from './prompt-builder';
import { generateLogoConcepts } from './gemini';
import { normalizeImage, applyDesignerization, upscaleImage } from './image-processing';
import { vectorizeImage, optimizeSvg } from './vectorization';
import { generateMockup } from './mockups';
import { createBrandKitZip } from './packaging';
import sharp from 'sharp';

export async function runGenerationPipeline(input: LogoGenerationInput, jobId: string, updateStatus: (status: Partial<JobStatus>) => void) {
    try {
        updateStatus({ status: 'running', progress: 10 });

        // 1. Prompt Building
        const prompt = buildConceptPrompt(input);
        console.log('Prompt built:', prompt);

        // 2. Generation
        updateStatus({ progress: 20 });
        const concepts = await generateLogoConcepts(prompt, input.referenceImages);
        const conceptData = concepts[0];

        let baseLogo: Buffer;

        if (conceptData.trim().startsWith('<svg')) {
            // It's an SVG string (fallback)
            baseLogo = await sharp({
                create: {
                    width: 1024,
                    height: 1024,
                    channels: 4,
                    background: { r: 0, g: 0, b: 0, alpha: 0 }
                }
            })
                .composite([{
                    input: Buffer.from(conceptData),
                    blend: 'over'
                }])
                .png()
                .toBuffer();
        } else {
            // It's likely a base64 image from Imagen
            const imageBuffer = Buffer.from(conceptData, 'base64');
            baseLogo = await sharp(imageBuffer)
                .resize(1024, 1024, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
                .png()
                .toBuffer();
        }

        updateStatus({ progress: 40 });

        // 3. Processing
        const designerized = await applyDesignerization(baseLogo);
        const upscaled = await upscaleImage(designerized);

        updateStatus({ progress: 60 });

        // 4. Vectorization
        console.log('Upscaling image...');
        // We need a black/white version for Potrace
        const bwBuffer = await sharp(upscaled).threshold(128).toBuffer();
        const rawSvg = await vectorizeImage(bwBuffer);
        const optimizedSvg = optimizeSvg(rawSvg);

        updateStatus({ progress: 70 });

        // 5. Variants & Mockups
        const variants = [
            { name: 'logo.svg', content: optimizedSvg },
            // Add more SVG variants if needed
        ];

        const pngs = [
            { name: 'logo-original.png', content: upscaled },
            { name: 'logo-1024.png', content: await sharp(upscaled).resize(1024).toBuffer() },
            // Add sizes
        ];

        const mockups = [
            { name: 'cap.png', content: await generateMockup(upscaled, 'cap') },
            { name: 'tote.png', content: await generateMockup(upscaled, 'tote') },
        ];

        updateStatus({ progress: 90 });

        // 6. Packaging
        const zipBuffer = await createBrandKitZip(variants, pngs, mockups, {
            input,
            prompt,
            timestamp: new Date().toISOString()
        });

        // Save zip to disk or upload (here we'll just return the path or URL)
        // For local dev, we can write to public folder
        const fs = require('fs');
        const path = require('path');
        const publicDir = path.join(process.cwd(), 'public', 'downloads');
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
        }
        const fileName = `brandkit-${jobId}.zip`;
        const filePath = path.join(publicDir, fileName);
        fs.writeFileSync(filePath, zipBuffer);

        updateStatus({
            status: 'completed',
            progress: 100,
            result: {
                brandkitUrl: `/downloads/${fileName}`,
                metadata: { prompt }
            }
        });

    } catch (error: any) {
        console.error('Pipeline error:', error);
        updateStatus({ status: 'failed', error: error.message });
    }
}
