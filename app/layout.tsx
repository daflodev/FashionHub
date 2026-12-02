import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Toaster } from "sonner" 

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "FashionHub | Detalles que hacen la diferencia",
    template: "%s | FashionHub" // Esto añade el nombre de la tienda al final de cada página
  },
  description: "Descubre accesorios, relojes y detalles especiales. Envíos a toda Colombia.",
  keywords: ["accesorios", "relojes", "joyería", "regalos", "tienda online", "Colombia"],
  authors: [{ name: "FashionHub Team" }],
  creator: "FashionHub",
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "/",
    title: "FashionHub | Detalles que hacen la diferencia",
    description: "Descubre accesorios, relojes y detalles especiales.",
    siteName: "FashionHub",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "FashionHub Cover",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FashionHub | Tu tienda de moda online",
    description: "Descubre la última colección de moda con las mejores ofertas.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  }
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={inter.className}>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}