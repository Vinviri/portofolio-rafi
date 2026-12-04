// Fetches the Side B data (channel, subscriber count, 3 newest long-form videos) from the
// YouTube Data API v3 and writes it as JSON. Runs daily in .github/workflows/youtube-data.yml.
//
// Usage: YOUTUBE_API_KEY=... node scripts/fetch-youtube.mjs [--out src/data/youtube.json]

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

// The Rafi Satria channel. Public information, so it lives in the code.
export const CHANNEL_ID = 'UC_I4veGhUaEvTTBBH3HCWBA';

const API = 'https://www.googleapis.com/youtube/v3/';
const VIDEO_COUNT = 3;

// The uploads playlist "UU<id>" has an undocumented long-form-only twin, "UULF<id>",
// which leaves out Shorts and live streams.
export function longFormPlaylistId(channelId) {
  if (!channelId.startsWith('UC')) throw new Error(`Not a channel ID: ${channelId}`);
  return `UULF${channelId.slice(2)}`;
}

async function callApi(fetchImpl, endpoint, params, apiKey) {
  const url = new URL(endpoint, API);
  for (const [name, value] of Object.entries({ ...params, key: apiKey })) url.searchParams.set(name, value);

  const res = await fetchImpl(url);
  if (!res.ok) {
    let detail = res.statusText;
    try {
      detail = (await res.json()).error?.message ?? detail;
    } catch {
      // Body was not JSON; keep the status text.
    }
    // Never include the URL: it carries the API key.
    throw new Error(`YouTube API ${endpoint} failed: ${res.status} ${detail}`.trim());
  }
  return res.json();
}

export async function fetchSideBData({ apiKey, channelId, fetchImpl = fetch, now = new Date() }) {
  const channels = await callApi(fetchImpl, 'channels', { part: 'snippet,statistics', id: channelId }, apiKey);
  const channel = channels.items?.[0];
  if (!channel) throw new Error(`YouTube channel not found: ${channelId}`);

  const playlist = await callApi(
    fetchImpl,
    'playlistItems',
    { part: 'contentDetails', maxResults: '10', playlistId: longFormPlaylistId(channelId) },
    apiKey,
  );
  const ids = (playlist.items ?? []).map((item) => item.contentDetails.videoId);

  const details = await callApi(fetchImpl, 'videos', { part: 'snippet', id: ids.join(',') }, apiKey);
  const byId = new Map((details.items ?? []).map((item) => [item.id, item]));

  const videos = ids
    .map((id) => byId.get(id))
    .filter((item) => item && item.snippet.liveBroadcastContent === 'none')
    .slice(0, VIDEO_COUNT)
    .map((item) => ({
      id: item.id,
      title: item.snippet.title,
      publishedAt: item.snippet.publishedAt,
      thumbnail: item.snippet.thumbnails?.medium?.url,
    }));

  const { snippet, statistics } = channel;
  return {
    updatedAt: now.toISOString(),
    channel: {
      title: snippet.title,
      url: snippet.customUrl ? `https://www.youtube.com/${snippet.customUrl}` : `https://www.youtube.com/channel/${channel.id}`,
      avatar: snippet.thumbnails?.default?.url,
      subscriberCount: statistics.hiddenSubscriberCount ? null : Number(statistics.subscriberCount),
    },
    videos,
  };
}

async function main() {
  const outIndex = process.argv.indexOf('--out');
  const out = outIndex === -1 ? 'src/data/youtube.json' : process.argv[outIndex + 1];
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) throw new Error('YOUTUBE_API_KEY is not set.');
  if (!CHANNEL_ID) throw new Error('CHANNEL_ID is not set in scripts/fetch-youtube.mjs.');

  const data = await fetchSideBData({ apiKey, channelId: CHANNEL_ID });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(data, null, 2) + '\n');
  console.log(`Wrote ${data.videos.length} videos for ${data.channel.title} to ${out}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
