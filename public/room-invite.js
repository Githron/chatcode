export const roomCodePattern = /^[a-zA-Z0-9_-]{3,24}$/;

export function inviteRoomCode(href) {
  let url;
  try { url = new URL(href); } catch { return ""; }
  const codes = [
    ...new URLSearchParams(url.hash.slice(1)).getAll("room"),
    ...url.searchParams.getAll("room")
  ];
  if (codes.length !== 1) return "";
  const code = codes[0].trim();
  return roomCodePattern.test(code) ? code : "";
}

export function roomInviteLink(origin, code) {
  if (typeof code !== "string" || !roomCodePattern.test(code) || code !== code.trim()) {
    throw new Error("Invalid room code.");
  }
  const url = new URL("/", origin);
  url.hash = new URLSearchParams({room:code}).toString();
  return url.href;
}

export async function copyInviteLink(link, clipboard, fallback) {
  try {
    await clipboard.writeText(link);
    return true;
  } catch {
    fallback(link);
    return false;
  }
}
