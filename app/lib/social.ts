export const platforms = ["whatsapp", "instagram", "facebook", "linkedin", "youtube", "x"] as const;
export type Platform = (typeof platforms)[number];
export type SocialProfiles = Partial<Record<Platform, string>>;

export const networks = {
  whatsapp: { name: "WhatsApp", hint: "Phone number with country code or wa.me link" },
  instagram: { name: "Instagram", hint: "@username or Instagram profile URL" },
  facebook: { name: "Facebook", hint: "Facebook username or profile URL" },
  linkedin: { name: "LinkedIn", hint: "LinkedIn company or personal profile URL" },
  youtube: { name: "YouTube", hint: "@handle or YouTube channel URL" },
  x: { name: "X", hint: "@username or X profile URL" },
};

// Build links only from the profile identifier. Discard tracking parameters and fragments.
export function socialUrl(platform: Platform, input?: string) {
  if (typeof input !== "string" || !input.trim()) return;
  let value = input.trim();
  if (value.includes("/")) {
    let url: URL;
    try {
      url = new URL(/^https:\/\//i.test(value) ? value : "https://" + value);
    } catch {
      return;
    }
    if (url.username || url.password || url.port) return;
    const host = url.hostname.replace(/^www\./, "");
    const expected = platform === "whatsapp" ? "wa.me" : platform + ".com";
    if (host !== expected && !(platform === "x" && host === "twitter.com")) return;
    value = url.pathname.slice(1).replace(/\/$/, "");
    if (platform === "facebook" && value === "profile.php") {
      const id = url.searchParams.get("id");
      if (id && /^\d+$/.test(id)) return "https://www.facebook.com/profile.php?id=" + id;
      return;
    }
  }
  const handle = value.replace(/^@/, "");
  switch (platform) {
    case "whatsapp": {
      const number = value.replace(/[\s()-]/g, "").replace(/^\+/, "");
      if (/^[1-9]\d{6,14}$/.test(number)) return "https://wa.me/" + number;
      break;
    }
    case "instagram":
      if (/^[a-z\d_](?:[a-z\d_.]{0,28}[a-z\d_])?$/i.test(handle) && !handle.includes(".."))
        return "https://www.instagram.com/" + handle + "/";
      break;
    case "facebook":
      if (/^[a-z\d][a-z\d.]{0,99}$/i.test(handle) && !handle.toLowerCase().endsWith(".php"))
        return "https://www.facebook.com/" + handle;
      break;
    case "linkedin":
      if (/^(company|in)\/[a-z\d_-]+$/i.test(value)) return "https://www.linkedin.com/" + value;
      break;
    case "youtube":
      if (/^(channel|c|user)\/[a-z\d_.-]+$/i.test(value)) return "https://www.youtube.com/" + value;
      if (/^[a-z\d_.-]{3,30}$/i.test(handle)) return "https://www.youtube.com/@" + handle;
      break;
    case "x":
      if (/^[a-z\d_]{1,15}$/i.test(handle)) return "https://x.com/" + handle;
  }
}

export function socialLinks(profiles: SocialProfiles = {}) {
  return platforms.flatMap((platform) => {
    const href = socialUrl(platform, profiles[platform]);
    return href ? [{ platform, href, name: networks[platform].name }] : [];
  });
}
