import sharp from 'sharp';

export async function generateMockup(logoBuffer: Buffer, type: 'cap' | 'tote' | 'shirt'): Promise<Buffer> {
    // For MVP, we'll create simple mockups by compositing the logo onto a solid background
    // In production, this would composite onto actual product photos

    const mockupSize = 2048;
    const logoSize = 512;

    // Ensure logo is in PNG format first
    const formattedLogo = await sharp(logoBuffer)
        .resize(logoSize, logoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();

    // Create background based on type
    const bgColor = type === 'cap' ? { r: 100, g: 100, b: 120 } :
        type === 'tote' ? { r: 245, g: 240, b: 235 } :
            { r: 50, g: 50, b: 50 };

    return sharp({
        create: {
            width: mockupSize,
            height: mockupSize,
            channels: 4,
            background: bgColor
        }
    })
        .composite([{
            input: formattedLogo,
            gravity: 'center'
        }])
        .png()
        .toBuffer();
}
