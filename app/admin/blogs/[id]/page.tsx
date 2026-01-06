'use client';

import { BlogEditor } from '@/components/BlogEditor';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/services/api';

export default function EditBlogPage() {
    const router = useRouter();
    const params = useParams();
    const [blog, setBlog] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            if (!params?.id) return;
            try {
                const data = await api.getBlogById(params.id as string);
                setBlog(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [params?.id]);

    const handleBack = () => {
        router.back();
    };

    const handleSuccess = () => {
        // router.push('/admin/blogs');
    };

    if (loading) return <div>Loading...</div>;
    if (!blog) return <div>Blog not found</div>;

    return <BlogEditor initialData={blog} onBack={handleBack} onSaveSuccess={handleSuccess} />;
}
