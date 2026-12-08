export const sia2026VideoUrl = "https://rfeqcidlnvpbabuuiozp.supabase.co/storage/v1/object/public/site-videos/epureau-sia-2026-c365e3b49c5f.mp4";
export const presentationVideoUrl = "https://rfeqcidlnvpbabuuiozp.supabase.co/storage/v1/object/public/site-videos/epureau-presentation-e42c48a4586a.mp4";

// Fixed destinations only: serve the films on the site origin without a media Function.
// The external rewrite forwards Safari's byte-range requests to storage.
export const siteVideoRewrites = [sia2026VideoUrl, presentationVideoUrl].map(destination => ({
  source: "/videos/" + new URL(destination).pathname.split("/").pop(), destination,
}));
export function siteVideoSource(value: string) {
  try {
    const url = new URL(value);
    return siteVideoRewrites.find(video => video.destination === url.origin + url.pathname)?.source ?? value;
  } catch { return value; }
}

const englishTracks = new Map([
  [sia2026VideoUrl, "/subtitles/epureau-sia-2026.en.vtt"],
  [presentationVideoUrl, "/subtitles/epureau-presentation.en.vtt"],
]);

// Attach this translation only to the exact film it was timed against.
// Replacing a video in the CMS must not retain unrelated subtitles.
export function englishSubtitlesForVideo(value: string) {
  try {
    const url = new URL(value);
    return englishTracks.get(url.origin + url.pathname);
  } catch {
    return undefined;
  }
}
