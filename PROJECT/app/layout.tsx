import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata, Viewport } from 'next'
import { ToastProvider } from '@/components/admin/toast-provider'
import { ScrollReveal } from '@/components/scroll-reveal'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://kelab-gim.vercel.app'),
  title: 'Kelab Gimnasium UMSKAL | Website Rasmi Gym UMSKAL',
  description: 'Laman rasmi Kelab Gimnasium Universiti Malaysia Sabah Kampus Antarabangsa Labuan. Terokai fasiliti gimnasium, pusat kecergasan, aktiviti, kepimpinan, kalkulator BMI dan sistem tempahan rasmi.',
  applicationName: 'Kelab Gimnasium UMSKAL',
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Kelab Gimnasium UMSKAL | Website Rasmi Gym UMSKAL',
    description: 'Laman rasmi Gym UMSKAL: gimnasium, pusat kecergasan, aktiviti, kalkulator BMI dan tempahan di Kampus Antarabangsa Labuan.',
    siteName: 'Kelab Gimnasium UMSKAL',
    locale: 'ms_MY',
    type: 'website',
    url: '/',
    images: [{ url: '/images/umskal-gym-1.jpeg', alt: 'Fasiliti gimnasium Kelab Gimnasium UMSKAL' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kelab Gimnasium UMSKAL | Website Rasmi',
    description: 'Kecergasan, disiplin dan komuniti mahasiswa UMSKAL di Labuan.',
    images: [{ url: '/images/umskal-gym-1.jpeg', alt: 'Fasiliti gimnasium Kelab Gimnasium UMSKAL' }],
  },
  icons: {
    icon: [
      { url: '/icon-dark-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon-light-32x32.png', sizes: '32x32', type: 'image/png', media: '(prefers-color-scheme: light)' },
    ],
    shortcut: '/icon-dark-32x32.png',
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0B0E11',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ms-MY">
      <body className="antialiased">
        {children}
        <ScrollReveal />
        <ToastProvider />
        {process.env.NODE_ENV === 'production' && <Analytics />}
        <SpeedInsights />
      </body>
    </html>
  )
}
