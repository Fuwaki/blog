import { getCollection } from 'astro:content';

export async function GET() {
	const posts = await getCollection('blog');
	const index = posts.map((post) => ({
		id: post.id,
		title: post.data.title,
		description: post.data.description,
		tags: post.data.tags,
		pubDate: post.data.pubDate.toISOString().slice(0, 10),
		body: post.body ?? '',
	}));
	return new Response(JSON.stringify(index), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}
