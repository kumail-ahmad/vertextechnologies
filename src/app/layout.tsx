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

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Vertex Technologies — Electronics Hardware, Arduino & Computer Parts | Srinagar',
  description:
    'Electronics & computer hardware store at Main Market, Sonwar, Srinagar 190001. Buy Arduino, ESP32, Raspberry Pi, sensors, ICs, soldering tools, SSDs, RAM, and accessories online.',
  keywords: [
    'Vertex Technologies Srinagar',
    'electronics hardware store Srinagar',
    'Arduino ESP32 Raspberry Pi Kashmir',
    'electronic components sensors Sonwar',
    'computer parts SSD RAM Srinagar',
  ],
  openGraph: {
    title: 'Vertex Technologies — Electronics Hardware & Computer Parts',
    description:
      'Electronics hardware, microcontroller boards, sensors, soldering tools, and PC components at Main Market, Sonwar, Srinagar 190001.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-white text-zinc-900 antialiased dark:bg-[#09090b] dark:text-zinc-100`}
      >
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
