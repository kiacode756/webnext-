export function optimizeCloudinaryImage(source: string, transformation = "f_auto,q_auto") {
  try {
    const url = new URL(source);
    if (url.hostname !== "res.cloudinary.com") return source;
    const marker = "/image/upload/";
    if (!url.pathname.includes(marker)) return source;
    url.pathname = url.pathname.replace(marker, `${marker}${transformation}/`);
    return url.toString();
  } catch {
    return source;
  }
}
