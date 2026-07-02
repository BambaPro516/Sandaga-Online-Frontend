/**
 * Per-page SEO metadata.
 *
 * Relies on React 19's native document-metadata support: <title>, <meta> and
 * <link> rendered anywhere in the tree are automatically hoisted into <head>.
 * No react-helmet needed. Since only one page renders at a time, the tags below
 * override the defaults set in index.html.
 */

const SITE_NAME = 'Sandaga Online'
const SITE_URL = 'https://www.sandaga-online.com'
const DEFAULT_IMAGE = `${SITE_URL}/logo-light.png`
const DEFAULT_DESCRIPTION =
  'Achetez smartphones, ordinateurs, écouteurs, TV et accessoires électroniques au meilleur prix, avec livraison au Sénégal.'

export default function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path = '',
  image = DEFAULT_IMAGE,
  type = 'website',
  noindex = false,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Boutique électronique en ligne au Sénégal`
  const url = `${SITE_URL}${path}`

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:locale" content="fr_FR" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </>
  )
}
