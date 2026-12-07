import './globals.css';
import Splash from '../components/Splash.jsx';

export const metadata = {
  title: 'Tap&Go — Tap. Pay. Go. | Cashless Payments for Liberia',
  description: 'Tap&Go helps people in Liberia pay at restaurants, shops, supermarkets, pharmacies and taxis with a secure wallet and merchant QR payments.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/brand/tapgo-primary.webp', apple: '/brand/tapgo-primary.webp' },
  appleWebApp: { capable: true, title: 'Tap&Go' },
};

const themeInit = `(function(){try{var t=localStorage.getItem('tg_theme');if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <Splash />
        {children}
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}` }} />
      </body>
    </html>
  );
}
