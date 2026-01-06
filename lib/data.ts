import pool from './db';
import { RowDataPacket } from 'mysql2';

export interface BlogPost {
    id: number;
    title: string;
    slug: string;
    content: string;
    author: string;
    status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED';
    created_at: Date;
    updated_at: Date;
}

export async function getBlogs(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM blog_posts ORDER BY created_at DESC LIMIT ? OFFSET ?',
        [limit, offset]
    );

    const [countResult] = await pool.query<RowDataPacket[]>(
        'SELECT COUNT(*) as total FROM blog_posts'
    );

    const total = countResult[0].total;

    return {
        blogs: rows as BlogPost[],
        totalPages: Math.ceil(total / limit),
        currentPage: page
    };
}

export async function getBlogBySlug(slug: string) {
    const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM blog_posts WHERE slug = ? LIMIT 1',
        [slug]
    );

    return (rows[0] as BlogPost) || null;
}

export async function getBlogById(id: number) {
    const [rows] = await pool.query<RowDataPacket[]>(
        'SELECT * FROM blog_posts WHERE id = ? LIMIT 1',
        [id]
    );
    return (rows[0] as BlogPost) || null;
}
