import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Preloader from "../components/Preloader"; // Import the Preloader component
import Navbar from "../components/Navbar"; // Import the Navbar component

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://gonesoon.vercel.app'),
  title: "GoneSoon - Create Expiring Links & Time-Limited Access | Event Links & Temporary URLs",
  description: "Create intelligent expiring links for events, promotions, and secure sharing. Features: geo-restrictions, click limits, time windows, and analytics. Perfect for event organizers, marketers, creators, and businesses needing controlled access.",
  keywords: "event links, temporary access, time-limited URLs, promotional links, secure file sharing, event registration links, limited-time offers, expiring content links, geo-restricted access, click tracking, temporary file access, event ticket links, promotional codes, time-based sharing, temporary permissions, regional content access, scheduled content release, digital event management, secure content distribution, temporary link generator",
  applicationName: 'GoneSoon',
  referrer: 'origin-when-cross-origin',
  alternates: {
    canonical: 'https://gonesoon.vercel.app',
    languages: {
      'en-US': '/en-US',
    },
  },
  openGraph: {
    title: "GoneSoon - Create Expiring Links & Time-Limited Access",
    description: "Generate smart expiring links for events, promotions, and secure sharing. Perfect for event organizers, marketers, and businesses needing controlled access.",
    url: 'https://gonesoon.vercel.app',
    siteName: 'GoneSoon',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'GoneSoon - Smart Link Management Platform',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Create Smart Expiring Links for Events & Promotions | GoneSoon',
    description: 'Generate intelligent expiring links with geo-restrictions, click limits, and time windows. Perfect for events, promotions, and secure sharing.',
    images: ['/logo.png'],
    creator: '@GoneSoon',
    site: '@GoneSoon',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'verification_token',
    yandex: 'verification_token',
    yahoo: 'verification_token',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.png" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Preloader />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
