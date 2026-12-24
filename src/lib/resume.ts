import type { Locale } from '../types/content'

export function resume(locale: Locale) {
  const filename = `Juan_Ochoa_CV_${locale.toUpperCase()}.pdf`
  return {
    href: '/resume/' + filename,
    download: filename,
    label: locale === 'es' ? 'Descargar CV' : 'Download Résumé',
  }
}
