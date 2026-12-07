import type { MetadataRoute } from 'next'
import { getEnv } from '@/lib/core/config/env'
import { isSearchIndexableAppUrl, SITE_URL } from '@/lib/core/utils/urls'

/**
 * Only `/api/` is blocked from crawling. App and utility surfaces stay
 * crawlable so search engines can see the `X-Robots-Tag: noindex` the proxy
 * sends on them (a disallowed URL can still be indexed from external links),
 * and `/_next/` stays crawlable so pages render with their scripts, styles,
 * and images.
 *
 * On Sim Cloud the load balancer answers `/robots.txt` from the public website,
 * which lists its sitemap; this serves self-hosted deployments and hosts the
 * website does not answer for, which have no sitemap to list.
 */
export default function robots(): MetadataRoute.Robots {
  // Dev / test / sandbox share the same image; only prod agent may be crawled.
  if (!isSearchIndexableAppUrl(getEnv('NEXT_PUBLIC_APP_URL'))) {
    return {
      rules: { userAgent: '*', disallow: '/' },
    }
  }

  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/'] },
  }
}
