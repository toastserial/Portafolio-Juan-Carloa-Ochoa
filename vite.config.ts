import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { alternates, origin, paths, seoHead } from './src/lib/seo'
import { DEFAULT_LOCALE, isLocale } from './src/lib/locale'

function render(html: string, pathname: string) {
  const lang = pathname.split('/')[1]
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE
  return html.replace('<html lang="es">', `<html lang="${locale}">`)
    .replace('<!-- seo -->', () => seoHead(locale, pathname === '/' ? `/${DEFAULT_LOCALE}` : pathname))
}

function seoFiles(): Plugin {
  return {
    name: 'portfolio-seo-files',
    transformIndexHtml(html, context) {
      if (context.server) return render(html, (context.originalUrl ?? '/').split('?')[0])
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset' || typeof index.source !== 'string' || !index.source.includes('<!-- seo -->')) {
          this.error('Missing SEO placeholder in index.html')
        }
        const template = index.source
        index.source = render(template, '/')
        for (const path of paths) {
          this.emitFile({ type: 'asset', fileName: path.slice(1) + '.html', source: render(template, path) })
        }
        this.emitFile({
          type: 'asset', fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
        })
        const urls = paths.map(path => `  <url>
    <loc>${origin}${path}</loc>
${alternates(path).map(({ lang, href }) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`).join('\n')}
  </url>`)
        this.emitFile({
          type: 'asset', fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
        })
      },
    },
  }
}

export default defineConfig({ plugins: [react(), tailwindcss(), seoFiles()] })
