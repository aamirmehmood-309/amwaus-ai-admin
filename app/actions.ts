'use server';

import pool from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createBlog(formData: FormData) {
    const title = formData.get('title') as string;
    const slug = formData.get('slug') as string;
    const content = formData.get('content') as string;
    const author = formData.get('author') as string;
    const status = formData.get('status') as string;

    if (!title || !slug || !content) {
        throw new Error('Missing required fields');
    }

    await pool.query(
        'INSERT INTO blog_posts (title, slug, content, author, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
        [title, slug, content, author || 'Admin', status || 'DRAFT']
    );

    revalidatePath('/blogs');
    revalidatePath('/admin/blogs');
    redirect('/admin/blogs');
}

export async function updateBlog(id: number, formData: FormData) {
    const title = formData.get('title') as string;
    const slug = formData.get('slug') as string;
    const content = formData.get('content') as string;
    const author = formData.get('author') as string;
    const status = formData.get('status') as string;

    await pool.query(
        'UPDATE blog_posts SET title = ?, slug = ?, content = ?, author = ?, status = ?, updated_at = NOW() WHERE id = ?',
        [title, slug, content, author, status, id]
    );

    revalidatePath('/blogs');
    revalidatePath('/admin/blogs');
    redirect('/admin/blogs');
}

export async function deleteBlog(id: number) {
    await pool.query('DELETE FROM blog_posts WHERE id = ?', [id]);
    revalidatePath('/blogs');
    revalidatePath('/admin/blogs');
}
