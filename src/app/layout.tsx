import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { CurrencyProvider } from '@/components/providers/CurrencyProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { WishlistProvider } from '@/components/providers/WishlistProvider';
import { Header } from '@/components/Header';
import { SlideOutCart } from '@/components/SlideOutCart';
import { Footer } from '@/components/Footer';
import { SITE_URL, STORE_INFO } from '@/lib/constants';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'Vertex Technologies — Electronics Hardware, Arduino & Computer Parts | Srinagar',
    template: '%s | Vertex Technologies',
  },
  description:
    'Electronics & computer hardware store at Barbar Shah, Srinagar, Jammu & Kashmir, India. Shop Arduino, ESP32, Raspberry Pi, sensors, components, soldering tools, 3D printers, SSDs, and RAM.',
  keywords: [
    'Vertex Technologies Srinagar',
    'electronics hardware store Barbar Shah Srinagar',
    'Arduino ESP32 Raspberry Pi Kashmir',
    'electronic components sensors Srinagar',
    'computer parts SSD RAM Srinagar',
    '3D printers filaments Srinagar',
  ],
  openGraph: {
    title: 'Vertex Technologies — Electronics Hardware & Computer Parts',
    description:
      'Electronics hardware, microcontroller boards, sensors, soldering tools, 3D printers, and PC components at Barbar Shah, Srinagar, Jammu & Kashmir, India.',
    url: SITE_URL,
    siteName: STORE_INFO.name,
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: STORE_INFO.name,
    url: SITE_URL,
    telephone: STORE_INFO.phone,
    email: STORE_INFO.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: STORE_INFO.streetLocality,
      addressLocality: STORE_INFO.city,
      addressRegion: STORE_INFO.state,
      addressCountry: 'IN',
    },
    openingHours: 'Mo-Sa 10:00-19:30',
    priceRange: '₹60 - ₹49,999',
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-white text-zinc-900 antialiased dark:bg-[#09090b] dark:text-zinc-100`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ThemeProvider>
          <CurrencyProvider>
            <ToastProvider>
              <WishlistProvider>
                <CartProvider>
                  <div className="flex min-h-screen flex-col">
                    <Header />
                    <main className="flex-1">{children}</main>
                    <Footer />
                  </div>
                  <SlideOutCart />
                </CartProvider>
              </WishlistProvider>
            </ToastProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
