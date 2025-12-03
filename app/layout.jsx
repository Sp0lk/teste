
import React from 'react';
import '../globals.css';

export const metadata = {
  title: 'TikTok Ads Dashboard',
  description: 'Track clicks, sales and events',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
