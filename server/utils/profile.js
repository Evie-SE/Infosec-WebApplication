const escapeXml = (value) =>
  String(value).replace(/[<>&"']/g, (char) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&apos;',
  })[char]);

const BIOS = {
  admin: "Store administrator keeping the ShoeHub catalog organized.",
  staff: "Store staff managing product listings and inventory.",
  seller: "Seller offering curated sneakers on ShoeHub.",
  customer: "Sneaker enthusiast shopping on ShoeHub.",
};

export function buildProfile(user) {
  const name = String(user.username || user.email || "User").trim();
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const seed = String(user.email || name);
  let hue = 0;
  for (const char of seed) {
    hue = (hue * 31 + char.charCodeAt(0)) % 360;
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">` +
    `<rect width="96" height="96" rx="48" fill="hsl(${hue}, 65%, 45%)"/>` +
    `<text x="48" y="50" text-anchor="middle" dominant-baseline="middle" ` +
    `font-family="Arial,Helvetica,sans-serif" font-size="36" font-weight="700" fill="#ffffff">` +
    `${escapeXml(initials || "?")}</text></svg>`;

  return {
    displayName: name,
    bio: BIOS[String(user.role || "").toLowerCase()] || "Member of the ShoeHub community.",
    avatarUrl: `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`,
  };
}
