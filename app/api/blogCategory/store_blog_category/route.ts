import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id, name, type } = body;

        if (!name || !type) {
            return NextResponse.json({ message: 'Name and Type are required' }, { status: 400 });
        }

        if (id) {
            // Update
            await pool.query(
                'UPDATE blog_categories SET name = ?, type = ?, updated_at = NOW() WHERE id = ?',
                [name, type, id]
            );
            const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM blog_categories WHERE id = ?', [id]);
            return NextResponse.json(rows[0]);
        } else {
            // Create
            const [result] = await pool.query<ResultSetHeader>(
                'INSERT INTO blog_categories (name, type, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
                [name, type]
            );
            const newId = result.insertId;
            const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM blog_categories WHERE id = ?', [newId]);
            return NextResponse.json(rows[0]);
        }
    } catch (error) {
        console.error('Database Error:', error);
        return NextResponse.json({ message: 'Failed to save category', error }, { status: 500 });
    }
}
