import type { MetadataRoute } from 'next'

const siteUrl = 'https://kelab-gim.vercel.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl}/`,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/polisi-privasi`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}
