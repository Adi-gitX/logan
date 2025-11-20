import sharp from 'sharp';

export type MockupType = 'business-card-front' | 'business-card-back' | 'letterhead' | 'social-profile' | 'social-cover' | 'cap' | 'tote';

export interface Mockup {
    name: string;
    type: MockupType;
    buffer: Buffer;
}

/**
 * Generate all professional mockups
 */
export async function generateAllMockups(logoBuffer: Buffer, brandName: string): Promise<Mockup[]> {
    const mockups: Mockup[] = [];

    // Business Card - Front
    mockups.push({
        name: 'business-card-front',
        type: 'business-card-front',
        buffer: await generateBusinessCardFront(logoBuffer, brandName)
    });

    // Business Card - Back
    mockups.push({
        name: 'business-card-back',
        type: 'business-card-back',
        buffer: await generateBusinessCardBack(logoBuffer)
    });

    // Letterhead
    mockups.push({
        name: 'letterhead',
        type: 'letterhead',
        buffer: await generateLetterhead(logoBuffer, brandName)
    });

    // Social Media - Profile Picture
    mockups.push({
        name: 'social-media-profile',
        type: 'social-profile',
        buffer: await generateSocialProfile(logoBuffer)
    });

    // Social Media - Cover Photo
    mockups.push({
        name: 'social-media-cover',
        type: 'social-cover',
        buffer: await generateSocialCover(logoBuffer, brandName)
    });

    // Product Mockups
    mockups.push({
        name: 'cap',
        type: 'cap',
        buffer: await generateProductMockup(logoBuffer, 'cap')
    });

    mockups.push({
        name: 'tote',
        type: 'tote',
        buffer: await generateProductMockup(logoBuffer, 'tote')
    });

    console.log(`✓ Generated ${mockups.length} professional mockups`);
    return mockups;
}

async function generateBusinessCardFront(logoBuffer: Buffer, brandName: string): Promise<Buffer> {
    const width = 1050;
    const height = 600;

    // Ensure logo is properly formatted and sized
    const logo = await sharp(logoBuffer)
        .resize(400, 200, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    return sharp({
        create: { width, height, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } }
    })
        .composite([{ input: logo, top: 50, left: 50 }])
        .png()
        .toBuffer();
}

async function generateBusinessCardBack(logoBuffer: Buffer): Promise<Buffer> {
    const width = 1050;
    const height = 600;

    const logoSmall = await sharp(logoBuffer)
        .resize(150, 80, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    return sharp({
        create: { width, height, channels: 4, background: { r: 245, g: 245, b: 250, alpha: 1 } }
    })
        .composite([{ input: logoSmall, gravity: 'center' }])
        .png()
        .toBuffer();
}

async function generateLetterhead(logoBuffer: Buffer, brandName: string): Promise<Buffer> {
    const width = 595;
    const height = 842;

    const logo = await sharp(logoBuffer)
        .resize(250, 100, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    return sharp({
        create: { width, height, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } }
    })
        .composite([{ input: logo, top: 40, left: 40 }])
        .png()
        .toBuffer();
}

async function generateSocialProfile(logoBuffer: Buffer): Promise<Buffer> {
    // Create square profile with logo centered
    return sharp(logoBuffer)
        .resize(400, 400, { fit: 'contain', background: { r: 59, g: 130, b: 246, alpha: 1 } })
        .png()
        .toBuffer();
}

async function generateSocialCover(logoBuffer: Buffer, brandName: string): Promise<Buffer> {
    const width = 1500;
    const height = 500;

    const logo = await sharp(logoBuffer)
        .resize(600, 250, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    return sharp({
        create: { width, height, channels: 4, background: { r: 30, g: 41, b: 59, alpha: 1 } }
    })
        .composite([{ input: logo, gravity: 'center' }])
        .png()
        .toBuffer();
}

async function generateProductMockup(logoBuffer: Buffer, type: 'cap' | 'tote'): Promise<Buffer> {
    const mockupSize = 2048;
    const logoSize = type === 'cap' ? 400 : 512;

    const logo = await sharp(logoBuffer)
        .resize(logoSize, logoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    const bgColor = type === 'cap'
        ? { r: 100, g: 100, b: 120, alpha: 1 }
        : { r: 245, g: 240, b: 235, alpha: 1 };

    return sharp({
        create: { width: mockupSize, height: mockupSize, channels: 4, background: bgColor }
    })
        .composite([{ input: logo, gravity: 'center' }])
        .png()
        .toBuffer();
}
