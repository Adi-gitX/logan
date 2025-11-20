import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.warn('GEMINI_API_KEY is not set in environment variables.');
}

const genAI = new GoogleGenerativeAI(API_KEY || '');

export async function generateLogoConcepts(prompt: string, referenceImages: string[] = []): Promise<string[]> {
    console.log('=== STARTING LOGO GENERATION ===');

    // Extract brand name FIRST
    const brandName = extractBrandName(prompt);
    console.log(`Brand name: "${brandName}"`);

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

        const aiPrompt = `Create an SVG logo for the brand "${brandName}".

${prompt}

CRITICAL OUTPUT REQUIREMENTS:
- Return ONLY raw SVG code (no markdown, no \`\`\`)
- Must include both ICON and TEXT "${brandName}"
- Icon on left, text on right in same SVG
- viewBox="0 0 1920 1024" (wider for text)
- Use <text> element with proper font styling
- Professional, modern design`;

        console.log('Calling Gemini API...');
        const result = await model.generateContent(aiPrompt);
        const response = await result.response;
        const text = response.text();

        let svg = text.match(/<svg[\s\S]*?<\/svg>/i)?.[0] || text;

        if (!svg.includes('<svg')) {
            throw new Error('No valid SVG generated');
        }

        console.log('✓ AI generated logo with text');
        return [svg];

    } catch (error: any) {
        console.error('AI failed:', error?.message);
        console.log('Using template with text...');
        return [createLogoWithText(brandName, prompt)];
    }
}

function extractBrandName(prompt: string): string {
    // Try multiple patterns
    const patterns = [
        /brand (?:named|called)\s+"([^"]+)"/i,
        /brand (?:named|called)\s+['']([^'']+)['']/i,
        /logo for\s+"([^"]+)"/i,
        /logo for\s+([A-Z][A-Za-z0-9]+)/,
        /"([A-Z][A-Za-z0-9]+)"/
    ];

    for (const pattern of patterns) {
        const match = prompt.match(pattern);
        if (match && match[1]) {
            return match[1].trim();
        }
    }

    return 'BRAND';
}

function createLogoWithText(brandName: string, prompt: string): string {
    // Detect requirements from prompt
    const hasChevron = /chevron|arrow/i.test(prompt);
    const colorMatch = prompt.match(/#[0-9A-Fa-f]{6}/);
    const color = colorMatch ? colorMatch[0] : '#CBA3FF';

    if (hasChevron) {
        // Chevron logo with text (Accelra style)
        return `<svg width="1920" height="1024" viewBox="0 0 1920 1024" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@600&amp;display=swap');
                </style>
            </defs>
            <!-- Icon: Double chevrons -->
            <g transform="translate(200, 512)">
                <path d="M-120,-100 L-20,0 L-120,100 L-60,100 L40,0 L-60,-100 Z" fill="${color}"/>
                <path d="M20,-100 L120,0 L20,100 L80,100 L180,0 L80,-100 Z" fill="${color}" opacity="0.9"/>
            </g>
            <!-- Text: Brand name -->
            <text x="450" y="560" font-family="Inter, Arial, sans-serif" font-size="160" font-weight="600" fill="#FFFFFF" letter-spacing="5">${brandName}</text>
        </svg>`;
    }

    // Default: Modern geometric logo with text
    return `<svg width="1920" height="1024" viewBox="0 0 1920 1024" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${color}"/>
                <stop offset="100%" stop-color="${adjustColor(color, -40)}"/>
            </linearGradient>
        </defs>
        <!-- Icon -->
        <circle cx="250" cy="512" r="200" fill="url(#grad)"/>
        <circle cx="250" cy="512" r="140" fill="none" stroke="#FFFFFF" stroke-width="20" opacity="0.4"/>
        <!-- Text -->
        <text x="520" y="560" font-family="Arial, sans-serif" font-size="160" font-weight="700" fill="#FFFFFF" letter-spacing="3">${brandName}</text>
    </svg>`;
}

function adjustColor(hex: string, amount: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
