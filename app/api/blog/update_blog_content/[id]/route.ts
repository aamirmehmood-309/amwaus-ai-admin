import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();

        const {
            title, slug, content, short_description,
            meta_title, meta_description, keywords,
            author_id, category_id, blog_img, status,
            scheduled_publish_at
        } = body;

        await pool.query(
            `UPDATE blog_posts SET 
        title=?, slug=?, content=?, short_description=?, 
        meta_title=?, meta_description=?, keywords=?, 
        category_id=?, blog_img=?, status=?, 
        scheduled_publish_at=?, updated_at=NOW() 
        WHERE post_id = ?`,
            [
                title, slug, content, short_description,
                meta_title, meta_description, keywords,
                category_id, blog_img, status,
                scheduled_publish_at || null,
                id
            ]
        );

        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM blog_posts WHERE post_id = ?', [id]);
        return NextResponse.json(rows[0]);

    } catch (error) {
        console.error('Database Error:', error);
        return NextResponse.json({ message: 'Failed to update blog', error }, { status: 500 });
    }
}
