import test from 'node:test';
import assert from 'node:assert/strict';
import { longFormPlaylistId, fetchSideBData } from './fetch-youtube.mjs';

const CHANNEL = {
  id: 'UCabc',
  snippet: { title: 'Rafi Satria', customUrl: '@rafisatria', thumbnails: { default: { url: 'https://yt3.example/a.jpg' } } },
  statistics: { subscriberCount: '1230', hiddenSubscriberCount: false },
};

const video = (id, liveBroadcastContent = 'none') => ({
  id,
  snippet: {
    title: `Video ${id}`,
    publishedAt: '2026-11-01T10:00:00Z',
    liveBroadcastContent,
    thumbnails: { medium: { url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` } },
  },
});

const playlist = (ids) => ({ items: ids.map((videoId) => ({ contentDetails: { videoId } })) });

const DEFAULTS = {
  channels: { items: [CHANNEL] },
  playlistItems: playlist(['v1', 'v2', 'v3', 'v4', 'v5']),
  // Returned in a different order than the playlist on purpose: the playlist order must win.
  videos: { items: [video('v5'), video('v4'), video('v3'), video('v2'), video('v1', 'upcoming')] },
};

function fake(overrides = {}) {
  const seenUrls = [];
  const fetchImpl = async (url) => {
    seenUrls.push(String(url));
    const endpoint = new URL(url).pathname.split('/').pop();
    const body = endpoint in overrides ? overrides[endpoint] : DEFAULTS[endpoint];
    return body instanceof Response ? body : new Response(JSON.stringify(body), { status: 200 });
  };
  return { fetchImpl, seenUrls };
}

const errorResponse = (status, message) => new Response(JSON.stringify({ error: { message } }), { status });

test('longFormPlaylistId', () => {
  assert.equal(longFormPlaylistId('UCabc'), 'UULFabc');
  assert.throws(() => longFormPlaylistId('abc'));
});

test('shapes data: 3 newest long-form, skips upcoming, keeps playlist order', async () => {
  const { fetchImpl, seenUrls } = fake();
  const data = await fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl, now: new Date('2026-12-04T00:00:00Z') });
  assert.equal(data.updatedAt, '2026-12-04T00:00:00.000Z');
  assert.deepEqual(data.channel, { title: 'Rafi Satria', url: 'https://www.youtube.com/@rafisatria', avatar: 'https://yt3.example/a.jpg', subscriberCount: 1230 });
  assert.deepEqual(data.videos.map((v) => v.id), ['v2', 'v3', 'v4']);
  assert.deepEqual(Object.keys(data.videos[0]).sort(), ['id', 'publishedAt', 'thumbnail', 'title']);
  assert.deepEqual(data.videos[0], { id: 'v2', title: 'Video v2', publishedAt: '2026-11-01T10:00:00Z', thumbnail: 'https://i.ytimg.com/vi/v2/mqdefault.jpg' });
  assert.ok(seenUrls.some((u) => u.includes('playlistId=UULFabc')));
});

test('hidden subscriber count becomes null', async () => {
  const hidden = { ...CHANNEL, statistics: { hiddenSubscriberCount: true } };
  const { fetchImpl } = fake({ channels: { items: [hidden] } });
  const data = await fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl });
  assert.equal(data.channel.subscriberCount, null);
});

test('no customUrl falls back to /channel/<id>', async () => {
  const noHandle = { ...CHANNEL, snippet: { ...CHANNEL.snippet, customUrl: undefined } };
  const { fetchImpl } = fake({ channels: { items: [noHandle] } });
  const data = await fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl });
  assert.equal(data.channel.url, 'https://www.youtube.com/channel/UCabc');
});

test('fewer than 3 long-form videos returns what exists', async () => {
  const { fetchImpl } = fake({
    playlistItems: playlist(['v1', 'v2', 'v3']),
    videos: { items: [video('v1', 'upcoming'), video('v2'), video('v3')] },
  });
  const data = await fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl });
  assert.deepEqual(data.videos.map((v) => v.id), ['v2', 'v3']);
});

test('API error rejects with endpoint and status, never the key', async () => {
  const failing = async () => errorResponse(403, 'quota exceeded');
  await assert.rejects(
    fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl: failing }),
    (err) => /channels/.test(err.message) && /403/.test(err.message) && !err.message.includes('KEY123'),
  );
});

test('unknown channel rejects', async () => {
  const { fetchImpl } = fake({ channels: { items: [] } });
  await assert.rejects(fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl }), /channel not found/i);
});

test('playlist 404 rejects', async () => {
  const { fetchImpl } = fake({ playlistItems: errorResponse(404, 'playlist not found') });
  await assert.rejects(
    fetchSideBData({ apiKey: 'KEY123', channelId: 'UCabc', fetchImpl }),
    (err) => /playlistItems/.test(err.message) && /404/.test(err.message) && !err.message.includes('KEY123'),
  );
});
