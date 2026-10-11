const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"];

/**
 * Finds the video id in a pasted YouTube link (watch, youtu.be, Shorts, Music, embed, or live links),
 * or returns null if the text isn't a YouTube video link.
 */
export function parseYouTubeId(input: string): string | null {
  const text = input.trim();
  if (VIDEO_ID.test(text)) return text;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  let id: string | null = null;
  if (url.hostname === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0];
  } else if (YOUTUBE_HOSTS.includes(url.hostname)) {
    const [section, value] = url.pathname.split("/").filter(Boolean);
    id = section === "watch" ? url.searchParams.get("v") : ["shorts", "embed", "live"].includes(section) ? value : null;
  }
  return id !== null && VIDEO_ID.test(id) ? id : null;
}

/** Explains a YouTube player error code in plain words. */
export function playerErrorMessage(code: number): string {
  switch (code) {
    case 101:
    case 150:
      return "This video's owner doesn't allow it to play outside YouTube. Try a different video.";
    case 100:
      return "That video was removed or is private. Try a different link.";
    case 2:
      return "That link doesn't point to a valid video. Check it and try again.";
    default:
      return "The video couldn't play. Check your connection and try again.";
  }
}
