import { LogoGenerationInput, StylePreset } from './types';

const STYLE_MODIFIERS: Record<StylePreset, string> = {
    modern: 'Modern, sleek, geometric, clean lines, contemporary.',
    minimal: 'Minimalist, reductionist, less is more, simple shapes, negative space.',
    premium: 'Luxury, high-end, sophisticated, elegant, refined, gold/silver accents (optional), serif or high-contrast sans-serif.',
    'dark-first': 'Dark background, neon or high-contrast bright accents, cyber, tech, futuristic, glow effects.'
};

export function buildConceptPrompt(input: LogoGenerationInput): string {
    const { brandDescription, stylePreset, referenceImages } = input;

    const styleText = STYLE_MODIFIERS[stylePreset] || STYLE_MODIFIERS.modern;
    const refText = referenceImages && referenceImages.length > 0
        ? ' Incorporate visual elements from the provided reference images, focusing on shapes and composition.'
        : '';

    let prompt = `
    Create 3 modern geometric logo concepts for the brand described as: "${brandDescription}".
    
    Style Guidelines:
    - ${styleText}
    - Dark-first palette (unless specified otherwise).
    - Vector-friendly, strong silhouettes.
    - Crisp shapes, no gradients (or subtle gradients only).
    - Introduce subtle handcrafted asymmetry (≤1.5%) to avoid a sterile AI look.
    
    ${refText}
    
    Output Requirements:
    - Generate isolated, high-resolution (4096×4096) transparent PNGs.
    - Include symbol-only, monogram, and geometric negative-space variations.
    - Ensure the logos are distinct and professional.
  `.trim();

    return prompt;
}
