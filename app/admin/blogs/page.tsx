'use client';

import { BlogList } from '@/components/BlogList';
import { useRouter } from 'next/navigation';

export default function AdminBlogsPage() {
    const router = useRouter();

    const handleEdit = (blog: any) => {
        router.push(`/admin/blogs/${blog.id}`);
    };

    const handleCreate = () => {
        router.push(`/admin/blogs/new`);
    };

    return <BlogList onEdit={handleEdit} onCreate={handleCreate} />;
}
