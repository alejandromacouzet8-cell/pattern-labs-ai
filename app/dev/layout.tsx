// Páginas de apoyo para pruebas locales. No existen en producción (ver cada página).
export const metadata = { title: "Pruebas locales", robots: { index: false, follow: false } };

export default function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#120c2e", color: "#f6f2ff" }}>{children}</body>
    </html>
  );
}
