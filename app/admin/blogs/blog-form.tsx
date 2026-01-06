'use client';

import { createBlog, updateBlog } from '@/app/actions';
import { BlogPost } from '@/lib/data';

export default function BlogForm({ blog }: { blog?: BlogPost }) {
    const isEdit = !!blog;

    // If edit, bind the ID to the update action
    const action = isEdit ? updateBlog.bind(null, blog.id) : createBlog;

    return (
        <form action={action} className="space-y-6 max-w-2xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input
                    name="title"
                    type="text"
                    defaultValue={blog?.title}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Slug</label>
                    <input
                        name="slug"
                        type="text"
                        defaultValue={blog?.slug}
                        required
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                    <select
                        name="status"
                        defaultValue={blog?.status || 'DRAFT'}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                        <option value="SCHEDULED">Scheduled</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Author</label>
                <input
                    name="author"
                    type="text"
                    defaultValue={blog?.author || 'Admin'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Content (HTML)</label>
                <textarea
                    name="content"
                    rows={10}
                    defaultValue={blog?.content}
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">Accepts raw HTML.</p>
            </div>

            <div className="pt-4 flex justify-end gap-3">
                <a href="/admin/blogs" className="px-4 py-2 text-slate-600 hover:text-slate-800">Cancel</a>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    {isEdit ? 'Update Post' : 'Create Post'}
                </button>
            </div>
        </form>
    );
}
