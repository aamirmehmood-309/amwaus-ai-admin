import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ path: string[] }> }
) {
    try {
        const { path: pathSegments } = await params;
        const relativePath = pathSegments.join('/');

        // Define the base storage directory (project root + server/storage)
        const storageDir = path.join(process.cwd(), 'server/storage');

        // Target file path
        const filePath = path.join(storageDir, relativePath);

        // Security check: ensure the file is within the storage directory
        if (!filePath.startsWith(storageDir)) {
            return new NextResponse('Forbidden', { status: 403 });
        }

        // Check if file exists
        if (!existsSync(filePath)) {
            return new NextResponse('Not Found', { status: 404 });
        }

        // Read file
        const fileBuffer = await readFile(filePath);

        // Determine content type based on extension
        const ext = path.extname(filePath).toLowerCase();
        const contentTypeMap: Record<string, string> = {
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.gif': 'image/gif',
            '.svg': 'image/svg+xml',
            '.webp': 'image/webp'
        };
        const contentType = contentTypeMap[ext] || 'application/octet-stream';

        return new NextResponse(fileBuffer, {
            headers: {
                'Content-Type': contentType,
                'Cache-Control': 'public, max-age=31536000, immutable',
            },
        });
    } catch (error) {
        console.error('Image Serving Error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
