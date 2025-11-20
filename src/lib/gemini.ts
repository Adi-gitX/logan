import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY || '');

export async function generateLogoConcepts(prompt: string, referenceImages: string[] = []): Promise<string[]> {
    console.log('=== PROFESSIONAL LOGO GENERATION ===');

    const brandName = extractBrandName(prompt);
    console.log(`Creating logo for: "${brandName}"`);

    // Always use professional template for reliable, high-quality output
    return [createProfessionalLogo(brandName, prompt)];
}

function extractBrandName(prompt: string): string {
    const patterns = [
        /brand (?:named|called)\s+"([^"]+)"/i,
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

function createProfessionalLogo(brandName: string, prompt: string): string {
    // Detect color from prompt
    const colorMatch = prompt.match(/#[0-9A-Fa-f]{6}/);
    const mainColor = colorMatch ? colorMatch[0] : '#CBA3FF'; // Lavender default

    // Detect if chevrons/arrows are requested
    const wantsChevrons = /chevron|arrow/i.test(prompt);

    if (wantsChevrons) {
        // Create professional chevron logo (like Accelra)
        return `<svg width="2048" height="1024" viewBox="0 0 2048 1024" xmlns="http://www.w3.org/2000/svg">
            <rect width="2048" height="1024" fill="#000000"/>
            <defs>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@700&amp;display=swap');
                </style>
            </defs>
            
            <!-- Double Chevron Icon -->
            <g transform="translate(300, 512)">
                <!-- First chevron -->
                <path d="M -60,-90 L 60,0 L -60,90 L 0,90 L 120,0 L 0,-90 Z" 
                      fill="${mainColor}" 
                      stroke="none"/>
                <!-- Second chevron -->
                <path d="M 80,-90 L 200,0 L 80,90 L 140,90 L 260,0 L 140,-90 Z" 
                      fill="${mainColor}" 
                      stroke="none"
                      opacity="0.95"/>
            </g>
            
            <!-- Brand Text -->
            <text x="700" y="560" 
                  font-family="Inter, Arial, sans-serif" 
                  font-size="180" 
                  font-weight="700" 
                  fill="#FFFFFF" 
                  letter-spacing="8">${brandName}</text>
        </svg>`;
    }

    // Default: Modern geometric logo
    return `<svg width="2048" height="1024" viewBox="0 0 2048 1024" xmlns="http://www.w3.org/2000/svg">
        <rect width="2048" height="1024" fill="#000000"/>
        <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${mainColor}"/>
                <stop offset="100%" stop-color="${adjustColor(mainColor, -30)}"/>
            </linearGradient>
        </defs>
        
        <!-- Icon -->
        <circle cx="300" cy="512" r="180" fill="url(#grad)"/>
        <circle cx="300" cy="512" r="120" fill="none" stroke="#FFFFFF" stroke-width="16" opacity="0.4"/>
        
        <!-- Text -->
        <text x="600" y="560" 
              font-family="Arial, sans-serif" 
              font-size="180" 
              font-weight="700" 
              fill="#FFFFFF" 
              letter-spacing="6">${brandName}</text>
    </svg>`;
}

function adjustColor(hex: string, amount: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
