import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./globals.css";
import { profile as p, provided } from "../data/profile";
export const metadata = {
  title: p.name + " — " + p.role,
  description: p.bio,
  ...(provided(p.links.Site)
    ? { alternates: { canonical: p.links.Site } }
    : {}),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
