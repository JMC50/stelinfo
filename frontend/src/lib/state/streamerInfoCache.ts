import { PUBLIC_SERVER_URL } from '$env/static/public';
import type { StreamerInfo } from '$lib/types';

// Fetched once on the select screen (while its tile shows a loading spinner)
// and read back instantly on the destination /stellar/[id] page, so that
// page doesn't need its own loading flash for the common "clicked a tile"
// path. Direct navigation (refresh, shared link) just falls back to
// fetching normally via the same function.
// Short-lived: long enough to cover the select -> detail navigation, short
// enough that live status doesn't go stale when the user comes back later.
const CACHE_TTL_MS = 60 * 1000;
const cache = new Map<string, { data: StreamerInfo; expiresAt: number }>();

export async function fetchStreamerInfo(id: string): Promise<StreamerInfo | null> {
	const cached = getCachedStreamerInfo(id);
	if (cached) return cached;

	const res = await fetch(`${PUBLIC_SERVER_URL}/streamer-info/${id}`, { credentials: 'include' });
	if (!res.ok) return null;

	const data: StreamerInfo = await res.json();
	// Don't hold on to a failed lookup — let the next visit retry it.
	if (!data.follow_lookup_failed) cache.set(id, { data, expiresAt: Date.now() + CACHE_TTL_MS });
	return data;
}

export function getCachedStreamerInfo(id: string): StreamerInfo | null {
	const cached = cache.get(id);
	return cached && cached.expiresAt > Date.now() ? cached.data : null;
}
