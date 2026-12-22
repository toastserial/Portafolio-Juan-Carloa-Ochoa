import { projects } from '../data/projects'
import { socialLinks } from '../data/socialLinks'
import type { Locale } from '../types/content'
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './locale'

export const origin = 'https://j8ag.dev'
const image = `${origin}/images/hero/juan-character-poster.jpg`
const author = 'Juan Carlos Ochoa Guzmán'
const pages = [
  {
    path: '',
    title: { es: 'Juan Carlos Ochoa — Desarrollador de Software', en: 'Juan Carlos Ochoa — Software Developer' },
    description: {
      es: 'Portafolio de Juan Carlos Ochoa: desarrollo de software, interfaces web, sistemas internos y soluciones basadas en datos.',
      en: 'Juan Carlos Ochoa’s portfolio: software development, web interfaces, internal systems, and data-informed solutions.',
    },
  },
  {
    path: '/about',
    title: { es: 'Sobre mí', en: 'About me' },
    description: {
      es: 'Conoce la experiencia profesional, formación y habilidades técnicas de Juan Carlos Ochoa.',
      en: 'Explore Juan Carlos Ochoa’s professional experience, education and technical skills.',
    },
  },
  {
    path: '/projects',
    title: { es: 'Proyectos', en: 'Projects' },
    description: {
      es: 'Proyectos de Juan Carlos Ochoa en desarrollo web, automatización y análisis de datos con Power BI.',
      en: 'Explore Juan Carlos Ochoa’s projects in web development, automation and data analysis with Power BI.',
    },
  },
  {
    path: '/contact',
    title: { es: 'Contacto', en: 'Contact' },
    description: {
      es: 'Encuentra los canales de contacto y perfiles profesionales de Juan Carlos Ochoa.',
      en: 'Find contact details and professional profiles for Juan Carlos Ochoa.',
    },
  },
  ...projects.map(project => ({
    path: `/projects/${project.id}`,
    title: project.title,
    description: project.solution,
  })),
]

export const paths = SUPPORTED_LOCALES.flatMap(lang => pages.map(page => `/${lang}${page.path}`))

export function alternates(pathname: string) {
  const suffix = pathname.slice(3)
  return [...SUPPORTED_LOCALES, 'x-default'].map(lang => ({
    lang,
    href: `${origin}/${lang === 'x-default' ? DEFAULT_LOCALE : lang}${suffix}`,
  }))
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function seoHead(locale: Locale, pathname: string) {
  const page = pages.find(item => pathname === `/${locale}${item.path}`)
  const es = locale === 'es'
  const url = origin + pathname
  const title = page ? page.title[locale] + (page.path ? ' | Juan Carlos Ochoa' : ' | Beyond the Interface') : author
  const description = (page ?? pages[0]).description[locale]
  const alt = es ? 'Avatar 3D de Juan Carlos Ochoa' : 'Juan Carlos Ochoa’s 3D avatar'
  const person = { '@id': origin + '/#person' }
  const site = { '@id': origin + '/#website' }
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person', ...person, name: author, url: origin + '/',
        jobTitle: es ? 'Desarrollador de software' : 'Software Developer',
        sameAs: socialLinks.filter(link => ['github', 'linkedin'].includes(link.id)).map(link => link.href),
      },
      { '@type': 'WebSite', ...site, name: 'Juan Carlos Ochoa', url: origin + '/', author: person, inLanguage: SUPPORTED_LOCALES },
      { '@type': 'WebPage', '@id': url + '#page', url, name: title, description, inLanguage: locale, isPartOf: site, author: person },
    ],
  }
  const meta = {
    description, robots: page ? 'index, follow' : 'noindex, follow',
    'og:type': 'website', 'og:site_name': 'Juan Carlos Ochoa', 'og:title': title,
    'og:description': description, 'og:url': url, 'og:locale': es ? 'es_HN' : 'en_US',
    'og:locale:alternate': es ? 'en_US' : 'es_HN',
    'og:image': image, 'og:image:type': 'image/jpeg', 'og:image:width': '1660', 'og:image:height': '1080',
    'og:image:alt': alt, 'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
  }
  return [
    `<title data-seo>${escapeHtml(title)}</title>`,
    ...Object.entries(meta).map(([key, value]) =>
      `<meta data-seo ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}">`),
    ...(page ? [
      `<link data-seo rel="canonical" href="${url}">`,
      ...alternates(pathname).map(({ lang, href }) => `<link data-seo rel="alternate" hreflang="${lang}" href="${href}">`),
      `<script data-seo type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`,
    ] : []),
  ].join('\n    ')
}
