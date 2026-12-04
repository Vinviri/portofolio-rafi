// Side B data, copied in from the youtube-data branch before the build (scripts/pull-youtube-data.mjs).
// The file may not exist, so it is loaded with an eager glob, which yields {} instead of failing the build.
const files = import.meta.glob('../data/youtube.json', { eager: true, import: 'default' });

export const sideBData = Object.values(files)[0] ?? null;
