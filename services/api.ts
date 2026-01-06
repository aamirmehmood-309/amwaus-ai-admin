import { BlogState, PublishPayload, Category } from '../types';

// Using relative path to utilize Next.js internal API routes
const BASE_URL = '/';

// Helper to normalize date strings (e.g. handle SQL format)
const normalizeDate = (dateStr: any): string | null => {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return dateStr.toISOString();

  const s = dateStr.toString();
  // If it looks like SQL timestamp "YYYY-MM-DD HH:mm:ss", replace space with T to make it ISO-compliant for Safari/date-fns
  if (s.match(/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}$/)) {
    return s.replace(' ', 'T');
  }
  return s;
};

export const getFullImageUrl = (img: string | null | undefined): string | null => {
  if (!img) return null;

  // Already full URL or blob URL
  if (/^(https?:\/\/|blob:)/i.test(img)) return img;

  // Ensure path is clean of leading slashes
  const cleanPath = img.replace(/^\/+/, '');
  debugger
  // If path starts with server/storage, use our dynamic serving API
  if (cleanPath.startsWith('api/images')) {
    // Remove the 'server/storage/' prefix so we can pass the rest to the API
    const subPath = cleanPath.substring('api/images/'.length);
    const servingUrl = `/api/images/${subPath}`;

    // If on localhost, use relative path to our new API
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return servingUrl;
    }
    // In production, prepend the superadmin domain but still use the API
    return `https://superadmin.amwaus.com${servingUrl}`;
  }
  // If path starts with server/storage, use our dynamic serving API
  if (cleanPath.startsWith('server/storage')) {
    // Remove the 'server/storage/' prefix so we can pass the rest to the API
    const subPath = cleanPath.substring('server/storage/'.length);
    const servingUrl = `/api/images/${subPath}`;

    // If on localhost, use relative path to our new API
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return servingUrl;
    }
    // In production, prepend the superadmin domain but still use the API
    return `https://superadmin.amwaus.com${servingUrl}`;
  }

  // Fallback for other paths (external images)
  return `https://devian.amwaus.com/${cleanPath}`;
};
const mapApiToBlog = (data: any): BlogState => {
  return {
    id: (data.post_id || data.id)?.toString(),
    title: data.title || '',
    categoryId: data.category_id?.toString() || '',
    category: data.categorie_name || data.category || 'Uncategorized',
    categoryType: data.category_type?.toString() as '1' | '2' | undefined,
    shortDescription: data.short_description || '',
    slug: data.slug || '',
    body: data.content || '',
    tags: data.tags
      ? Array.isArray(data.tags)
        ? data.tags
        : data.tags.split(',')
      : [],
    featuredImage: getFullImageUrl(data.blog_img || null),
    status:
      data.status === 'true' || data.status === true || data.status === 'PUBLISHED'
        ? 'PUBLISHED'
        : data.status === 'scheduled' || data.status === 'SCHEDULED'
          ? 'SCHEDULED'
          : 'DRAFT',
    publishedAt: normalizeDate(data.created_at || data.Timestamp),
    scheduledPublishAt: normalizeDate(data.scheduled_publish_at),
    timezone: data.timezone || 'UTC',
    seoFields: {
      metaTitle: data.meta_title || '',
      metaDescription: data.meta_description || '',
      canonicalUrl: data.canonical_url || '',
      keywords: data.keywords
        ? Array.isArray(data.keywords)
          ? data.keywords
          : data.keywords.split(',')
        : [],
      ogTitle: data.og_title || '',
      ogDescription: data.og_description || '',
      ogImage: getFullImageUrl(data.og_image || null),
    },
  };
};

const mapApiToCategory = (data: any): Category => {
  return {
    id: data.id?.toString(),
    name: data.category_name || data.name || '',
    type: data.type?.toString() || '1',
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
};

export const api = {
  /**
   * Fetch all blogs
   * Endpoint: /api/blog/get_all_blogs
   */
  getAllBlogs: async (): Promise<BlogState[]> => {
    try {
      const response = await fetch(`${BASE_URL}api/blog/get_all_blogs`);
      if (!response.ok) throw new Error('Failed to fetch blogs');
      const data = await response.json();

      const rawList = Array.isArray(data) ? data : (data.data || []).reverse();
      return rawList.map(mapApiToBlog);
    } catch (error) {
      console.error("API Error:", error);
      return [];
    }
  },

  /**
   * Fetch a single blog by ID
   */
  getBlogById: async (id: string): Promise<BlogState> => {
    const response = await fetch(`${BASE_URL}api/blog/get_blog_content/${id}`);
    if (!response.ok) throw new Error('Failed to fetch blog');
    const data = await response.json();
    const blogData = (data.id || data.title) ? data : (data.data || data);
    return mapApiToBlog(blogData);
  },

  /**
   * Store/Update blog content
   * Endpoint: /api/blog/store_blog_content (Create) OR /api/blog/update_blog_content/:id (Update)
   */
  storeBlog: async (payload: PublishPayload): Promise<BlogState> => {
    let endpoint = `${BASE_URL}api/blog/store_blog_content`;

    // Check if we are updating an existing blog
    if (payload.blog.id) {
      endpoint = `${BASE_URL}api/blog/update_blog_content/${payload.blog.id}`;
    }

    // Transform payload to match backend validation structure if needed
    // But based on "use this validation object", the backend likely expects these keys in the body
    const backendPayload = {
      title: payload.blog.title,
      short_description: payload.blog.shortDescription,
      meta_title: payload.blog.seoFields.metaTitle,
      meta_description: payload.blog.seoFields.metaDescription,
      content: payload.blog.body,
      blog_img: payload.blog.featuredImage, // Note: If this is base64, ensure backend handles it. 
      slug: payload.blog.slug,
      author_id: 1, // Hardcoded or from auth context
      category_id: payload.blog.categoryId,
      keywords: payload.blog.seoFields.keywords.join(','),
      status: payload.blog.status === 'PUBLISHED' ? 'true' : (payload.blog.status === 'SCHEDULED' ? 'scheduled' : 'false'),
      scheduled_publish_at: payload.blog.scheduledPublishAt,
      timezone: payload.blog.timezone,
      // Include other fields if necessary
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(backendPayload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Backend Validation Error:", errorData);
      throw new Error(errorData.message || 'Failed to save blog');
    }
    const data = await response.json();
    return mapApiToBlog(data);
  },

  /**
   * Delete a blog
   * Endpoint: /api/blog/delete_blog
   */
  deleteBlog: async (id: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}api/blog/delete_blog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (!response.ok) throw new Error('Failed to delete blog');
  },

  // --- Category Endpoints ---

  getAllCategories: async (): Promise<Category[]> => {
    try {
      const response = await fetch(`${BASE_URL}api/blogCategory/get_blog_category`);
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      const rawList = Array.isArray(data) ? data : (data.data || []);
      return rawList.map(mapApiToCategory);
    } catch (error) {
      console.error("API Error Categories:", error);
      return [];
    }
  },

  storeCategory: async (category: Category): Promise<Category> => {
    const payload = {
      id: category.id,
      name: category.name,
      type: category.type,
    };

    const response = await fetch(`${BASE_URL}api/blogCategory/store_blog_category`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to save category');
    }
    const data = await response.json();
    return mapApiToCategory(data);
  },

  deleteCategory: async (id: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}api/blogCategory/delete_blog_category`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (!response.ok) throw new Error('Failed to delete category');
  },

  /**
   * Upload an image
   * Endpoint: /api/upload
   */
  uploadImage: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${BASE_URL}api/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Failed to upload image');
    }

    const data = await response.json();
    return data.url;
  },

  /**
   * Run scheduled publish manually
   * Endpoint: /api/blog/publish-scheduled
   */
  runScheduledPublish: async (): Promise<{ success: boolean; count: number; message: string; publishedBlogs?: any[] }> => {
    const response = await fetch(`${BASE_URL}api/blog/publish-scheduled`, {
      method: 'GET',
    });
    if (!response.ok) throw new Error('Failed to run scheduler');
    return await response.json();
  }
};