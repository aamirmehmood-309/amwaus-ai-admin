import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

async function processScheduledPublish() {
    // First, get the IDs of blogs that will be published
    const [blogsToPublish] = await pool.query<RowDataPacket[]>(
        `SELECT post_id, title FROM blog_posts 
         WHERE status = 'scheduled' 
         AND scheduled_publish_at IS NOT NULL 
         AND scheduled_publish_at <= NOW()`
    );

    if (blogsToPublish.length === 0) {
        return {
            success: true,
            count: 0,
            message: 'No scheduled posts due for publishing.'
        };
    }

    const ids = blogsToPublish.map(b => b.post_id);

    const query = `
        UPDATE blog_posts 
        SET status = 'true', updated_at = NOW() 
        WHERE post_id IN (?)
    `;

    const [result] = await pool.query<ResultSetHeader>(query, [ids]);

    console.log(`[Scheduler] Published ${result.affectedRows} posts:`, blogsToPublish.map(b => b.title).join(', '));

    return {
        success: true,
        count: result.affectedRows,
        publishedBlogs: blogsToPublish,
        message: `Successfully published ${result.affectedRows} scheduled posts.`
    };
}

export async function POST() {
    try {
        const result = await processScheduledPublish();
        return NextResponse.json(result);
    } catch (error) {
        console.error('Scheduled Publish (POST) Error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed' },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const result = await processScheduledPublish();
        return NextResponse.json(result);
    } catch (error) {
        console.error('Scheduled Publish (GET) Error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed' },
            { status: 500 }
        );
    }
}
