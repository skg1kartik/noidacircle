import { getSupabase } from '@/lib/supabase';
import { minutesSince, timeAgo, type CivicIssue, type CommentRow, type Post } from '@/lib/data';

type Client = NonNullable<ReturnType<typeof getSupabase>>;

/** PostgREST may return an embedded relation as an object or a one-element array. */
export function one<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

const POST_SELECT = 'id,title,body,category,image_url,is_anonymous,created_at,sectors(name),profiles!posts_author_id_fkey(username)';

export async function fetchPosts(client: Client): Promise<{ posts: Post[]; error?: string }> {
  const { data, error } = await client.from('posts').select(POST_SELECT).order('created_at', { ascending: false }).limit(50);
  if (error) return { posts: [], error: error.message };

  const posts: Post[] = (data ?? []).map((p: any) => {
    const age = minutesSince(p.created_at);
    return {
      id: p.id,
      title: p.title,
      body: p.body ?? '',
      category: p.category,
      sector: one<any>(p.sectors)?.name ?? 'Noida',
      author: p.is_anonymous ? 'anonymous_neighbor' : (one<any>(p.profiles)?.username ?? 'neighbor'),
      created: timeAgo(age),
      ageMin: age,
      votes: 0,
      comments: 0,
      imageUrl: p.image_url ?? null,
    };
  });

  const ids = posts.map((p) => p.id);
  if (ids.length) {
    const [votesRes, commentsRes] = await Promise.all([
      client.from('votes').select('post_id,vote').in('post_id', ids),
      client.from('comments').select('post_id').in('post_id', ids),
    ]);
    const totals: Record<string, number> = {};
    (votesRes.data ?? []).forEach((v: any) => { totals[v.post_id] = (totals[v.post_id] ?? 0) + v.vote; });
    const counts: Record<string, number> = {};
    (commentsRes.data ?? []).forEach((c: any) => { counts[c.post_id] = (counts[c.post_id] ?? 0) + 1; });
    posts.forEach((p) => { p.votes = totals[p.id] ?? 0; p.comments = counts[p.id] ?? 0; });
  }
  return { posts };
}

export async function fetchMine(client: Client, userId: string) {
  const [votesRes, savedRes] = await Promise.all([
    client.from('votes').select('post_id,vote').eq('user_id', userId),
    client.from('saved_posts').select('post_id').eq('user_id', userId),
  ]);
  const votes: Record<string, number> = {};
  (votesRes.data ?? []).forEach((v: any) => { votes[v.post_id] = v.vote; });
  const saved = (savedRes.data ?? []).map((s: any) => s.post_id as string);
  return { votes, saved };
}

export async function fetchComments(client: Client, postId: string): Promise<{ rows: CommentRow[]; error?: string }> {
  const { data, error } = await client.from('comments').select('id,body,created_at,profiles(username)').eq('post_id', postId).order('created_at', { ascending: true }).limit(100);
  if (error) return { rows: [], error: error.message };
  return {
    rows: (data ?? []).map((c: any) => ({
      id: c.id,
      author: one<any>(c.profiles)?.username ?? 'neighbor',
      body: c.body,
      created: timeAgo(minutesSince(c.created_at)),
    })),
  };
}

export async function fetchCivic(client: Client): Promise<{ issues: CivicIssue[]; error?: string }> {
  const { data, error } = await client
    .from('civic_issues')
    .select('id,post_id,status,issue_type,authority_reference,created_at,sectors(name),posts(title,body)')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) return { issues: [], error: error.message };
  return {
    issues: (data ?? []).map((c: any) => {
      const age = minutesSince(c.created_at);
      const post = one<any>(c.posts);
      return {
        id: c.id,
        postId: c.post_id,
        type: c.issue_type,
        status: c.status,
        sector: one<any>(c.sectors)?.name ?? 'Noida',
        title: post?.title ?? c.issue_type,
        body: post?.body ?? '',
        reference: c.authority_reference,
        created: timeAgo(age),
        ageMin: age,
      };
    }),
  };
}
