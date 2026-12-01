/** Racine minimale : les vraies pages sont les pages statiques de ../site. Elle ne sert qu'à la page 404. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
