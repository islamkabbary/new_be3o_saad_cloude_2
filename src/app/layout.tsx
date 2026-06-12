// app/layout.tsx
import type { Metadata } from 'next'
import { Poppins } from 'next/font/google'
import "../../node_modules/@fortawesome/fontawesome-free/css/all.min.css"
import "./globals.css"
import UserContextProvider from './Context/UserContext'
import ThemeProvider from './Context/ThemeContext'
import I18nProvider from './Context/I18nContext'
import ToastProvider from './Context/ToastContext'
import ReportProvider from './Context/ReportContext'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Be3ly — Buy & Sell in Egypt',
    template: '%s — Be3ly',
  },
  description: 'Be3ly is Egypt\'s marketplace to buy and sell electronics, furniture, vehicles, clothes, watches, and more.',
  keywords: ['buy', 'sell', 'Egypt', 'marketplace', 'ads', 'classified'],
}

// Pre-paint script — applies persisted theme + lang to <html> before React
// hydrates, so users never see a light/dark or LTR/RTL flash on reload.
const NO_FLASH_SCRIPT = `
(function () {
  try {
    var d = document.documentElement;
    var lang = localStorage.getItem('be3o_lang');
    if (lang !== 'ar' && lang !== 'en') lang = 'en';
    d.lang = lang;
    d.dir = lang === 'ar' ? 'rtl' : 'ltr';

    var t = localStorage.getItem('be3o_theme');
    if (t !== 'dark' && t !== 'light') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    if (t === 'dark') d.classList.add('dark');
    d.dataset.theme = t;
  } catch (e) {}
})();
`

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <ToastProvider>
              <ReportProvider>
                <UserContextProvider>{children}</UserContextProvider>
              </ReportProvider>
            </ToastProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
