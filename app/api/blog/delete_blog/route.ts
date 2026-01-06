import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id } = body;

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        await pool.query('DELETE FROM blog_posts WHERE post_id = ?', [id]);

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Database Error:', error);
        return NextResponse.json({ message: 'Failed to delete blog', error }, { status: 500 });
    }
}
