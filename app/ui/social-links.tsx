import { socialLinks, type Platform, type SocialProfiles } from "../lib/social";

const icons = {
  whatsapp: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="1.9" d="M3.8 17A9.6 9.6 0 1 1 7 20.2L2.6 21.4Z" />
      <path d="M8.3 6.9c-.6 0-1.7 1.3-1.7 2.8 0 2.9 4.9 7.7 8.3 7.7 1.4 0 2.7-1 2.8-2.3.1-.5 0-.6-.4-.8l-2.4-1.2c-.4-.2-.6-.1-.9.3l-.9 1.1a8.2 8.2 0 0 1-3.8-3.4l.9-1.2c.2-.3.2-.5.1-.8l-.9-2c-.2-.3-.7-.2-1.1-.2Z" />
    </>
  ),
  instagram: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4.3" />
      </g>
      <circle cx="17.5" cy="6.6" r="1.2" />
    </>
  ),
  facebook: (
    <path d="M14 22v-9h3.2l.5-3.6H14V7.2c0-1.3.4-1.9 2-1.9h1.9V2.1L15.1 2c-3.3 0-5.2 2-5.2 5.2v2.2H7V13h2.9v9Z" />
  ),
  linkedin: (
    <>
      <circle cx="4.7" cy="4.7" r="2.2" />
      <path d="M2.8 8.4h3.8v12.9H2.8zm6.3 0h3.7v1.8a4.3 4.3 0 0 1 4-2.1c3.8 0 4.7 2.3 4.7 5.8v7.4h-3.9v-7c0-1.6-.3-2.9-2.1-2.9-2 0-2.5 1.5-2.5 3.2v6.7H9.1Z" />
    </>
  ),
  youtube: (
    <path
      fillRule="evenodd"
      d="M2 7.5C2.4 5 4 4.8 12 4.8s9.6.2 10 2.7c.4 3 .4 6 0 9-.4 2.5-2 2.7-10 2.7S2.4 19 2 16.5c-.4-3-.4-6 0-9ZM10 8.6v6.8l6-3.4Z"
    />
  ),
  x: (
    <path
      fillRule="evenodd"
      d="M2.5 3h6.1l4.6 6.3L18.7 3H21l-6.8 7.7L21.7 21h-6.1l-5.1-7L4.3 21H2l7.5-8.4ZM5.8 4.7l10.7 14.6h1.9L7.7 4.7Z"
    />
  ),
} satisfies Record<Platform, React.ReactNode>;

export function SocialLinks({ profiles, compact = false }: { profiles: SocialProfiles; compact?: boolean }) {
  const links = socialLinks(profiles);
  if (!links.length) return null;
  return (
    <nav className="social-links" aria-label={compact ? "Foxlune social links" : "Connect with Foxlune"}>
      {links.map(({ platform, href, name }) => {
        const label = platform === "whatsapp" ? "Chat on WhatsApp" : name;
        return (
          <a
            key={platform}
            data-platform={platform}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={compact ? label : undefined}
            title={compact ? label : undefined}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
              {icons[platform]}
            </svg>
            {!compact && label}
          </a>
        );
      })}
    </nav>
  );
}
