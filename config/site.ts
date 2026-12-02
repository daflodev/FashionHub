export const siteConfig = {
  name: "FashionHub",
  shortName: "FH",
  description: "Piezas especiales, accesorios y detalles para acompañarte todos los días.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://tudominio.com",
  contact: {
    email: "contacto@fashionhub.com",
    phone: "+1234567890",
    whatsapp: "573000000000",
    whatsappMessage: "Hola, estoy interesado en sus productos.",
    address: "Colombia",
  },
  links: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },
  currency: {
    code: "COP",
    symbol: "$",
  },
  features: {
    enableBlog: false,
    enableAmazonDropshipping: true,
  }
}

export type SiteConfig = typeof siteConfig