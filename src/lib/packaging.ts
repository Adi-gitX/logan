import JSZip from 'jszip';

export async function createBrandKitZip(
    vectors: { name: string; content: string }[],
    pngs: { name: string; content: Buffer }[],
    mockups: { name: string; content: Buffer }[],
    metadata: any
): Promise<Buffer> {
    const zip = new JSZip();

    // Add Vectors
    const vectorsFolder = zip.folder('vectors');
    if (vectorsFolder) {
        vectors.forEach((v) => vectorsFolder.file(v.name, v.content));
    }

    // Add PNGs
    const pngsFolder = zip.folder('pngs');
    if (pngsFolder) {
        pngs.forEach((p) => pngsFolder.file(p.name, p.content));
    }

    // Add Mockups
    const mockupsFolder = zip.folder('mockups');
    if (mockupsFolder) {
        mockups.forEach((m) => mockupsFolder.file(m.name, m.content));
    }

    // Add Metadata
    zip.file('metadata.json', JSON.stringify(metadata, null, 2));
    zip.file('README.txt', 'Thank you for using Private Modern Logo Generator.\n\nThis kit contains your logo in various formats and mockups.');

    return zip.generateAsync({ type: 'nodebuffer' });
}
