const VIDEO_BASE_URL = process.env.NEXT_PUBLIC_VIDEO_BASE_URL?.replace(/\/+$/, "");

/** Build a video URL from a drill's existing local path or filename. */
export function getVideoUrl(videoFilePath: string): string {
  const filename = videoFilePath.split("/").pop();

  if (!filename) return "";

  return VIDEO_BASE_URL
    ? `${VIDEO_BASE_URL}/${encodeURIComponent(filename)}`
    : `/videos/${encodeURIComponent(filename)}`;
}
