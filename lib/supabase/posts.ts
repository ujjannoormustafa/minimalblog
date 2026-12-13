export const POST_SELECT = `
  id,
  title,
  description,
  content,
  image,
  category,
  date,
  read_time,
  author,
  author_avatar,
  featured,
  user_id,
  created_at,
  post_likes ( user_id ),
  post_ratings ( user_id, rating ),
  post_comments ( id, user_id, user_name, user_avatar, text, created_at )
`;

export interface SupabasePostRow {
    id: string;
    title: string;
    description: string;
    content: string;
    image: string;
    category: string;
    date: string;
    read_time: string;
    author: string;
    author_avatar: string;
    featured: boolean;
    user_id: string | null;
    created_at: string;
    post_likes?: { user_id: string }[] | null;
    post_ratings?: { user_id: string; rating: number }[] | null;
    post_comments?: {
        id: string;
        user_id: string;
        user_name: string;
        user_avatar: string;
        text: string;
        created_at: string;
    }[] | null;
}

export function mapPostRow(row: SupabasePostRow) {
    const comments = (row.post_comments ?? [])
        .slice()
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
        .map((c) => ({
            id: c.id,
            userId: c.user_id,
            userName: c.user_name,
            userAvatar: c.user_avatar,
            text: c.text,
            createdAt: c.created_at,
        }));

    return {
        _id: row.id,
        id: row.id,
        title: row.title,
        description: row.description,
        content: row.content,
        image: row.image,
        category: row.category,
        date: row.date,
        readTime: row.read_time,
        author: row.author,
        authorAvatar: row.author_avatar,
        featured: row.featured,
        userId: row.user_id,
        likes: (row.post_likes ?? []).map((l) => l.user_id),
        ratings: (row.post_ratings ?? []).map((r) => ({
            userId: r.user_id,
            rating: r.rating,
        })),
        comments,
        createdAt: row.created_at,
    };
}
