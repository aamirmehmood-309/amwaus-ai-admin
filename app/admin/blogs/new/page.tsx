'use client';

import { BlogEditor } from '@/components/BlogEditor';
import { useRouter } from 'next/navigation';

export default function NewBlogPage() {
    const router = useRouter();

    const handleBack = () => {
        router.back();
    };

    const handleSuccess = () => {
        // Optionally redirect or show success
        router.push('/admin/blogs');
    };

    return <BlogEditor onBack={handleBack} onSaveSuccess={handleSuccess} />;
}
