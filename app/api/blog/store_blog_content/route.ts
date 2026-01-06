import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(request: Request) {
    try {
        const body = await request.json();

        // Extract fields based on api.ts payload structure
        const {
            id, // Might be passed if update logic is weird in frontend, but api.ts splits store vs update endpoints usually?
            // Wait, api.ts says: endpoint = `${BASE_URL}api/blog/store_blog_content`; OR update_blog_content/:id
            // So this route is likely just for CREATE if logic follows REST, but sometimes "store" means upsert.
            // Let's assume this is strictly CREATE if no ID in URL, but let's check field usage.
            title, slug, content, short_description,
            meta_title, meta_description, keywords,
            author_id, category_id, blog_img, status,
            scheduled_publish_at
        } = body;

        // INSERT
        const [result] = await pool.query<ResultSetHeader>(
            `INSERT INTO blog_posts 
        (title, slug, content, short_description, meta_title, meta_description, keywords, author_id, category_id, blog_img, status, created_at, updated_at, scheduled_publish_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)`,
            [
                title,
                slug,
                content,
                short_description || '',
                meta_title || '',
                meta_description || '',
                keywords || '',
                author_id || 1,
                category_id || 0,
                blog_img || null,
                status || 'DRAFT',
                scheduled_publish_at || null
            ]
        );

        // Fetch back the created blog
        const newId = result.insertId;
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM blog_posts WHERE post_id = ?', [newId]);

        return NextResponse.json(rows[0]);

    } catch (error) {
        console.error('Database Error:', error);
        return NextResponse.json({ message: 'Failed to create blog', error }, { status: 500 });
    }
}
