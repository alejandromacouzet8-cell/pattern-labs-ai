import type { NextConfig } from "next";

// El español vive en la raíz (/analizar, /ex…). Internamente todo cuelga de /[lang].
const ES_ROUTES = ["analizar", "pareja", "ex", "crush", "amistad", "grupo", "privacidad", "terminos", "guias", "w", "metodologia"];

// Rutas bonitas en inglés y portugués → misma página física.
const ALIASES: Array<[string, string]> = [
  ["/en/analyze", "/en/analizar"],
  ["/en/couple", "/en/pareja"],
  ["/en/friends", "/en/amistad"],
  ["/en/group", "/en/grupo"],
  ["/en/privacy", "/en/privacidad"],
  ["/en/terms", "/en/terminos"],
  ["/en/method", "/en/metodologia"],
  ["/pt/analisar", "/pt/analizar"],
  ["/pt/casal", "/pt/pareja"],
  ["/pt/amizade", "/pt/amistad"],
  ["/pt/privacidade", "/pt/privacidad"],
  ["/pt/termos", "/pt/terminos"],
  ["/pt/metodologia", "/pt/metodologia"],
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  // inlineCss: el CSS pesa ~7 KB; meterlo en el HTML quita una petición que bloquea el primer pintado.
  experimental: { globalNotFound: true, inlineCss: true },
  // Las tipografías de las tarjetas (next/og) se leen del disco: hay que incluirlas en el despliegue.
  outputFileTracingIncludes: {
    "/api/og": ["./assets/og-fonts/*"],
    "/api/share": ["./assets/og-fonts/*"],
  },

  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/es" },
        ...ES_ROUTES.map((r) => ({ source: `/${r}/:path*`, destination: `/es/${r}/:path*` })),
        ...ALIASES.filter(([from, to]) => from !== to).map(([source, destination]) => ({ source, destination })),
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    return [
      // Quien venga de un pago hecho con la versión anterior (/?session_id=…) cae donde se desbloquea.
      { source: "/", has: [{ type: "query", key: "session_id" }], destination: "/analizar", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
