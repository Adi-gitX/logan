import sharp from 'sharp';

export interface BrandColor {
    name: string;
    hex: string;
    rgb: { r: number; g: number; b: number };
    cmyk: { c: number; m: number; y: number; k: number };
}

export interface BrandPalette {
    primary: BrandColor;
    secondary: BrandColor;
    accent: BrandColor;
    neutrals: BrandColor[];
}

/**
 * Extract primary color from logo SVG
 */
export function extractPrimaryColor(svgContent: string): string {
    // Look for fill colors in SVG
    const colorMatches = svgContent.match(/fill="(#[0-9A-Fa-f]{6})"/g) || [];
    const colors = colorMatches.map(m => m.match(/#[0-9A-Fa-f]{6}/)?.[0]).filter(Boolean) as string[];

    // Filter out white/black/gray
    const vibrantColors = colors.filter(c => {
        const hex = c.toLowerCase();
        // Check if it's white, black, or a gray (same values for r,g,b)
        if (hex === '#ffffff' || hex === '#000000') return false;

        // Check for grays (all RGB components are similar)
        const r = parseInt(hex.substring(1, 3), 16);
        const g = parseInt(hex.substring(3, 5), 16);
        const b = parseInt(hex.substring(5, 7), 16);
        const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
        return maxDiff > 20; // Not a gray if RGB values differ enough
    });

    return vibrantColors[0] || '#8B5CF6';
}

/**
 * Generate complete brand color palette
 */
export function generateBrandPalette(primaryHex: string): BrandPalette {
    const primary = createBrandColor('Primary', primaryHex);

    // Generate secondary (complementary)
    const secondaryHex = getComplementaryColor(primaryHex);
    const secondary = createBrandColor('Secondary', secondaryHex);

    // Generate accent (triadic)
    const accentHex = getTriadicColor(primaryHex);
    const accent = createBrandColor('Accent', accentHex);

    // Generate neutrals (grays)
    const neutrals = [
        createBrandColor('Dark Gray', '#2D3748'),
        createBrandColor('Medium Gray', '#718096'),
        createBrandColor('Light Gray', '#E2E8F0'),
        createBrandColor('Off White', '#F7FAFC')
    ];

    return { primary, secondary, accent, neutrals };
}

function createBrandColor(name: string, hex: string): BrandColor {
    const rgb = hexToRgb(hex);
    const cmyk = rgbToCmyk(rgb);

    return { name, hex, rgb, cmyk };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

function rgbToCmyk(rgb: { r: number; g: number; b: number }): { c: number; m: number; y: number; k: number } {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;

    const k = 1 - Math.max(r, g, b);
    const c = k === 1 ? 0 : (1 - r - k) / (1 - k);
    const m = k === 1 ? 0 : (1 - g - k) / (1 - k);
    const y = k === 1 ? 0 : (1 - b - k) / (1 - k);

    return {
        c: Math.round(c * 100),
        m: Math.round(m * 100),
        y: Math.round(y * 100),
        k: Math.round(k * 100)
    };
}

function getComplementaryColor(hex: string): string {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb);

    // Rotate hue by 180 degrees
    hsl.h = (hsl.h + 180) % 360;

    const complementaryRgb = hslToRgb(hsl);
    return rgbToHex(complementaryRgb);
}

function getTriadicColor(hex: string): string {
    const rgb = hexToRgb(hex);
    const hsl = rgbToHsl(rgb);

    // Rotate hue by 120 degrees
    hsl.h = (hsl.h + 120) % 360;

    const triadicRgb = hslToRgb(hsl);
    return rgbToHex(triadicRgb);
}

function rgbToHsl(rgb: { r: number; g: number; b: number }): { h: number; s: number; l: number } {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(hsl: { h: number; s: number; l: number }): { r: number; g: number; b: number } {
    const h = hsl.h / 360;
    const s = hsl.s / 100;
    const l = hsl.l / 100;

    let r, g, b;

    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;

        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
    };
}

function rgbToHex(rgb: { r: number; g: number; b: number }): string {
    return '#' + [rgb.r, rgb.g, rgb.b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

/**
 * Generate color palette swatch image
 */
export async function generatePaletteSwatch(palette: BrandPalette): Promise<Buffer> {
    const swatchWidth = 200;
    const swatchHeight = 300;
    const spacing = 20;

    const totalWidth = (swatchWidth + spacing) * 4 - spacing;
    const totalHeight = swatchHeight;

    // Create base canvas
    const canvas = await sharp({
        create: {
            width: totalWidth,
            height: totalHeight,
            channels: 4,
            background: { r: 255, g: 255, b: 255, alpha: 1 }
        }
    }).png().toBuffer();

    // For simplicity, return a basic swatch
    // In production, you'd composite individual color blocks
    return canvas;
}
