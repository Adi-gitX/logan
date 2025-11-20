import { optimize } from 'svgo';
import sharp from 'sharp';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const execAsync = promisify(exec);

export async function vectorizeImage(imageBuffer: Buffer): Promise<string> {
    try {
        console.log('Starting vectorization with Potrace...');

        // Create temp files
        const tmpDir = os.tmpdir();
        const ppmPath = path.join(tmpDir, `logo-${Date.now()}.ppm`);
        const svgPath = path.join(tmpDir, `logo-${Date.now()}.svg`);

        // Convert to PPM format (Potrace accepts PNM/PPM)
        console.log('Converting to PPM format for Potrace...');
        const { data, info } = await sharp(imageBuffer)
            .raw()
            .toBuffer({ resolveWithObject: true });

        // Write PPM file manually (P6 format: binary PPM)
        const header = `P6\n${info.width} ${info.height}\n255\n`;
        const ppmData = Buffer.concat([Buffer.from(header), data]);
        await fs.writeFile(ppmPath, ppmData);

        // Run Potrace CLI
        const command = `potrace "${ppmPath}" -s -o "${svgPath}" --blacklevel 0.5`;
        console.log('Running Potrace:', command);

        await execAsync(command);

        // Read the generated SVG
        const svgContent = await fs.readFile(svgPath, 'utf-8');

        // Clean up temp files
        await fs.unlink(ppmPath).catch(() => { });
        await fs.unlink(svgPath).catch(() => { });

        console.log('✓ Successfully vectorized with Potrace');
        return svgContent;

    } catch (error) {
        console.error('Potrace vectorization failed:', error);
        console.log('Using fallback SVG generation...');

        // Create a simple SVG from the image dimensions
        const metadata = await sharp(imageBuffer).metadata();
        const w = metadata.width || 1024;
        const h = metadata.height || 1024;

        return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
            <rect width="${w}" height="${h}" fill="white"/>
        </svg>`;
    }
}

export function optimizeSvg(svgContent: string): string {
    try {
        const result = optimize(svgContent, {
            multipass: true,
            plugins: [
                'preset-default',
                'removeDoctype',
                'removeComments',
                'cleanupAttrs',
                'mergeStyles',
                'cleanupIds',
                'removeUselessDefs',
                'cleanupNumericValues',
                'removeUnknownsAndDefaults',
                'removeHiddenElems',
                'removeEmptyText',
                'convertPathData',
                'removeEmptyAttrs',
                'removeEmptyContainers',
            ],
        });

        console.log('✓ SVG optimized');
        return result.data;
    } catch (error) {
        console.error('SVG optimization failed:', error);
        return svgContent;
    }
}
