import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json({ message: 'ID is required' }, { status: 400 });
        }

        // Check if categories are used in blog_posts (Optional: prevent deletion or handle gracefully)
        // For now, let's just delete.

        await pool.query('DELETE FROM blog_categories WHERE id = ?', [id]);

        return NextResponse.json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Database Error:', error);
        return NextResponse.json({ message: 'Failed to delete category', error }, { status: 500 });
    }
}
