'use client';

import { ContentCalendar } from '@/components/ContentCalendar';
import { useRouter } from 'next/navigation';

export default function CalendarPage() {
    const router = useRouter();

    const handleEdit = (blog: any) => {
        router.push(`/admin/blogs/${blog.id}`);
    };

    return <ContentCalendar onEditBlog={handleEdit} />;
}
