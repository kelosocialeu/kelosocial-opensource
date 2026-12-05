import "./globals.css";
import type { Metadata, Viewport } from "next";

import MobileNavigationShell from "@/components/layout/MobileNavigationShell";
import MobileOrientationLock from "@/components/layout/MobileOrientationLock";
import DisplayPreferencesBootstrap from "@/components/layout/DisplayPreferencesBootstrap";
import EmojiCompatibility from "@/components/layout/EmojiCompatibility";
import PublicLanguageSelector from "@/components/layout/PublicLanguageSelector";
import SystemNotificationBootstrap from "@/components/layout/SystemNotificationBootstrap";
import SystemNotificationWatcher from "@/components/layout/SystemNotificationWatcher";
import BioMentionLinker from "@/components/profile/BioMentionLinker";
import ProfileEditBridge from "@/components/profile/ProfileEditBridge";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { TranslationProvider } from "@/components/providers/TranslationProvider";

const APP_NAME = "Social Network";
const APP_TITLE = "Social Network — Réseau social décentralisé";
const APP_DESCRIPTION = "Un réseau social décentralisé basé sur AT Protocol. Personnalisez votre expérience et gardez le contrôle de vos données.";
const APP_LOGO = "/brand-placeholder.svg";

export const metadata: Metadata = {
  metadataBase: new URL("https://example.com"),
  applicationName: APP_NAME,
  title: { default: APP_TITLE, template: `%s · ${APP_NAME}` },
  description: APP_DESCRIPTION,
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
  other: { "mobile-web-app-capable": "yes" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: APP_LOGO, type: "image/png" }],
    shortcut: [{ url: APP_LOGO, type: "image/png" }],
    apple: [{ url: APP_LOGO, type: "image/png" }],
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: APP_NAME,
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: [{ url: APP_LOGO, alt: "Logo du projet" }],
  },
  twitter: {
    card: "summary",
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    images: [APP_LOGO],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-[100dvh] overflow-x-hidden bg-[#faf9f6] font-sans text-gray-900 antialiased">
        {/* Mastodon verification link: present in the HTML but invisible to users. */}
        <a
          rel="me"
          href="https://mastodon.social/@kelosocial"
          aria-hidden="true"
          tabIndex={-1}
          className="hidden"
        >
          Mastodon
        </a>
        <AuthProvider>
          <TranslationProvider>
            <DisplayPreferencesBootstrap />
            <EmojiCompatibility />
            <PublicLanguageSelector />
            <SystemNotificationBootstrap />
            <SystemNotificationWatcher />
            <MobileOrientationLock />
            <BioMentionLinker />
            <ProfileEditBridge />
            <MobileNavigationShell>{children}</MobileNavigationShell>
          </TranslationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
