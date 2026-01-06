import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function GET(request: Request) {
    try {
        // Find blogs that are SCHEDULED and their scheduled time has passed
        // Note: scheduled_publish_at should be stored in UTC or server time.
        // Assuming UTC for robust handling.

        // We look for 'scheduled' text status.
        // Check for (status = 'SCHEDULED' OR status = 'scheduled') just in case.

        const [rows] = await pool.query<RowDataPacket[]>(
            `SELECT post_id, title, scheduled_publish_at 
             FROM blog_posts 
             WHERE status IN ('SCHEDULED', 'scheduled') 
             AND scheduled_publish_at <= NOW()`
        );

        if (rows.length === 0) {
            return NextResponse.json({ message: 'No scheduled posts to publish.', count: 0 });
        }

        const idsToPublish = rows.map(row => row.post_id);

        if (idsToPublish.length > 0) {
            await pool.query(
                `UPDATE blog_posts 
                 SET status = 'PUBLISHED', updated_at = NOW() 
                 WHERE post_id IN (?)`,
                [idsToPublish]
            );
        }

        return NextResponse.json({
            message: 'Successfully published scheduled posts',
            count: idsToPublish.length,
            published_ids: idsToPublish
        });

    } catch (error) {
        console.error('Cron Job Error:', error);
        return NextResponse.json({ message: 'Failed to run cron job', error }, { status: 500 });
    }
}
