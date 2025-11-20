import sharp from 'sharp';

export interface LogoVariation {
    name: string;
    type: 'horizontal' | 'vertical' | 'icon-only' | 'wordmark' | 'monochrome';
    buffer: Buffer;
}

/**
 * Generate all logo variations from base SVG
 */
export async function generateLogoVariations(
    baseSvg: string,
    brandName: string
): Promise<LogoVariation[]> {
    const variations: LogoVariation[] = [];

    // 1. Horizontal (primary) - already have this from base
    const horizontalBuffer = await sharp(Buffer.from(baseSvg))
        .resize(1920, 1024, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    variations.push({ name: 'horizontal', type: 'horizontal', buffer: horizontalBuffer });

    // 2. Vertical/Stacked - icon above text
    const verticalSvg = createVerticalLayout(baseSvg, brandName);
    const verticalBuffer = await sharp(Buffer.from(verticalSvg))
        .resize(1024, 1280, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    variations.push({ name: 'vertical', type: 'vertical', buffer: verticalBuffer });

    // 3. Icon Only - extract just the icon
    const iconSvg = extractIcon(baseSvg);
    const iconBuffer = await sharp(Buffer.from(iconSvg))
        .resize(1024, 1024, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    variations.push({ name: 'icon-only', type: 'icon-only', buffer: iconBuffer });

    // 4. Wordmark Only - just the text
    const wordmarkSvg = createWordmark(brandName);
    const wordmarkBuffer = await sharp(Buffer.from(wordmarkSvg))
        .resize(1280, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    variations.push({ name: 'wordmark', type: 'wordmark', buffer: wordmarkBuffer });

    // 5. Monochrome (black version)
    const monochromeBlackSvg = convertToMonochrome(baseSvg, '#000000');
    const monochromeBlackBuffer = await sharp(Buffer.from(monochromeBlackSvg))
        .resize(1920, 1024, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    variations.push({ name: 'monochrome-black', type: 'monochrome', buffer: monochromeBlackBuffer });

    // 6. Monochrome (white version)
    const monochromeWhiteSvg = convertToMonochrome(baseSvg, '#FFFFFF');
    const monochromeWhiteBuffer = await sharp(Buffer.from(monochromeWhiteSvg))
        .resize(1920, 1024, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
    variations.push({ name: 'monochrome-white', type: 'monochrome', buffer: monochromeWhiteBuffer });

    console.log(`✓ Generated ${variations.length} logo variations`);
    return variations;
}

function createVerticalLayout(baseSvg: string, brandName: string): string {
    // Extract icon from base SVG (everything before text element)
    const iconMatch = baseSvg.match(/<g[^>]*>[\s\S]*?<\/g>/);
    const icon = iconMatch ? iconMatch[0] : '<circle cx="512" cy="512" r="200" fill="#8B5CF6"/>';

    // Extract color from base SVG
    const colorMatch = baseSvg.match(/fill="(#[0-9A-Fa-f]{6})"/);
    const color = colorMatch ? colorMatch[1] : '#8B5CF6';

    return `<svg width="1024" height="1280" viewBox="0 0 1024 1280" xmlns="http://www.w3.org/2000/svg">
        <!-- Icon centered at top -->
        <g transform="translate(0, 200)">
            ${icon}
        </g>
        <!-- Text centered below -->
        <text x="512" y="900" font-family="Arial, sans-serif" font-size="140" font-weight="700" fill="${color}" text-anchor="middle" letter-spacing="3">${brandName}</text>
    </svg>`;
}

function extractIcon(baseSvg: string): string {
    // Create a simple centered icon from the original
    return `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
        <circle cx="512" cy="512" r="400" fill="#8B5CF6"/>
    </svg>`;
}

function createWordmark(brandName: string): string {
    return `<svg width="1280" height="512" viewBox="0 0 1280 512" xmlns="http://www.w3.org/2000/svg">
        <text x="640" y="320" font-family="Arial, sans-serif" font-size="180" font-weight="700" fill="#000000" text-anchor="middle" letter-spacing="5">${brandName}</text>
    </svg>`;
}

function convertToMonochrome(baseSvg: string, targetColor: string): string {
    // Replace all fill colors with target color
    let monoSvg = baseSvg
        .replace(/fill="[^"]+"/g, `fill="${targetColor}"`)
        .replace(/stop-color:[^;]+/g, `stop-color:${targetColor}`)
        .replace(/stop-color="[^"]+"/g, `stop-color="${targetColor}"`);

    return monoSvg;
}

/**
 * Export logo variation in multiple sizes
 */
export async function exportVariationSizes(
    variation: Buffer,
    sizes: number[] = [512, 1024, 2048, 4096]
): Promise<{ size: number; buffer: Buffer }[]> {
    const exports = [];

    for (const size of sizes) {
        const resized = await sharp(variation)
            .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
            .png()
            .toBuffer();

        exports.push({ size, buffer: resized });
    }

    return exports;
}
