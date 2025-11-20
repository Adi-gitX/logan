import { LogoGenerationInput, JobStatus } from './types';
import { buildConceptPrompt } from './prompt-builder';
import { generateLogoConcepts } from './gemini';
import { normalizeImage, applyDesignerization, upscaleImage } from './image-processing';
import { vectorizeImage, optimizeSvg } from './vectorization';
import { generateAllMockups } from './mockups';
import { generateLogoVariations } from './logo-variations';
import { extractPrimaryColor, generateBrandPalette } from './brand-colors';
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
            // It's an SVG string - render it directly to PNG
            baseLogo = await sharp(Buffer.from(conceptData))
                .resize(1024, 1024, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
                .png()
                .toBuffer();
        } else {
            // It's likely a base64 image from Imagen
            const imageBuffer = Buffer.from(conceptData, 'base64');
            baseLogo = await normalizeImage(imageBuffer);
        }

        updateStatus({ progress: 40 });

        // 3. Processing
        const designerized = await applyDesignerization(baseLogo);
        const upscaled = await upscaleImage(designerized);

        updateStatus({ progress: 60 });

        // 4. Vectorization
        console.log('Vectorizing logo...');
        const bwBuffer = await sharp(upscaled).threshold(128).toBuffer();
        const rawSvg = await vectorizeImage(bwBuffer);
        const optimizedSvg = optimizeSvg(rawSvg);

        updateStatus({ progress: 70 });

        // 5. PREMIUM: Generate logo variations (TEMPORARILY DISABLED - fixing dimension issues)
        console.log('Preparing logo variations...');
        const brandName = input.brandDescription.split(' ')[0] || 'BRAND';
        // const logoVariations = await generateLogoVariations(conceptData, brandName);

        // 6. PREMIUM: Extract and generate complete brand color palette
        console.log('Generating brand color palette...');
        const primaryColor = extractPrimaryColor(conceptData);
        const brandPalette = generateBrandPalette(primaryColor);

        // 7. PREMIUM: Generate all professional mockups  
        console.log('Generating professional mockups...');
        const allMockups = await generateAllMockups(upscaled, brandName);

        updateStatus({ progress: 85 });

        // 8. Package everything
        const variants = [
            { name: 'primary.svg', content: optimizedSvg }
        ];

        const pngs = [
            { name: 'original-4096.png', content: upscaled },
            { name: 'standard-1024.png', content: await sharp(upscaled).resize(1024).toBuffer() }
        ];

        const mockups = allMockups.map(m => ({
            name: `${m.name}.png`,
            content: m.buffer
        }));

        // Add brand colors to metadata
        const metadata = {
            input,
            prompt,
            brandName,
            colorPalette: brandPalette,
            timestamp: new Date().toISOString()
        };

        updateStatus({ progress: 90 });

        // 9. Create ZIP
        const zipBuffer = await createBrandKitZip(variants, pngs, mockups, metadata);

        // Save zip
        const fs = require('fs');
        const path = require('path');
        const publicDir = path.join(process.cwd(), 'public', 'downloads');
        if (!fs.existsSync(publicDir)) {
            fs.mkdirSync(publicDir, { recursive: true });
        }
        const fileName = `brandkit-${jobId}.zip`;
        const filePath = path.join(publicDir, fileName);
        fs.writeFileSync(filePath, zipBuffer);

        console.log(`✓ Complete brand kit created: ${fileName}`);

        updateStatus({
            status: 'completed',
            progress: 100,
            result: {
                brandkitUrl: `/downloads/${fileName}`,
                metadata: {
                    prompt,
                    brandName,
                    variations: 1,
                    mockups: allMockups.length,
                    colorPalette: brandPalette
                }
            }
        });

    } catch (error: any) {
        console.error('Pipeline error:', error);
        updateStatus({ status: 'failed', error: error.message });
    }
}
