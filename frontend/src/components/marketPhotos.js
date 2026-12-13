const COMMONS_API = 'https://commons.wikimedia.org/w/api.php'

const QUERIES = [
  'incategory:"Candlestick charts"',
  'incategory:"Stocks charts"',
  'incategory:"Stock market indexes charts"',
  'incategory:"Stock exchange prices"',
  'incategory:"Technical analysis"',
  '"stock exchange" "market data" filetype:bitmap',
  '"stock market" "trading chart" filetype:bitmap',
]

async function searchPhotos(query, signal) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', origin: '*',
    generator: 'search', gsrnamespace: '6', gsrlimit: '30', gsrsearch: query,
    prop: 'imageinfo', iiprop: 'url|size|mime|sha1|extmetadata', iiurlwidth: '960',
    iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
  })
  const response = await fetch(`${COMMONS_API}?${params}`, { signal })
  if (!response.ok) throw new Error('Market image search failed')
  const result = await response.json()
  if (result.error) throw new Error('Market image search failed')
  return result.query?.pages ?? []
}

export async function getMarketPhotos(signal) {
  const requestSignal = AbortSignal.any([signal, AbortSignal.timeout(8500)])
  const results = await Promise.allSettled(QUERIES.map(query => searchPhotos(query, requestSignal)))
  const pages = results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
  const photos = new Map()

  // Interleave search rankings so a larger category does not crowd out the others.
  for (const page of pages.sort((first, second) => first.index - second.index)) {
    const image = page.imageinfo?.[0]
    const metadata = image?.extmetadata
    const license = metadata?.LicenseShortName?.value
    const author = metadata?.Artist?.value
    const licenseUrl = metadata?.LicenseUrl?.value
    if (!image?.thumburl || !image.descriptionurl || !image.mime?.startsWith('image/')) continue
    if (image.width < 450 || image.width < image.height || /\.(gif|tiff?)$/i.test(page.title)) continue
    if (!/^(CC BY(?:-SA)? [\d.]+|CC0|Public domain)$/i.test(license ?? '')) continue
    if (license.startsWith('CC BY') && (!author || !licenseUrl?.startsWith('https://'))) continue

    const id = image.sha1 || String(page.pageid)
    if (photos.has(id)) continue
    photos.set(id, {
      id,
      description: page.title.replace(/^File:/, '').replace(/\.[^.]+$/, ''),
      src: image.thumburl,
      source: image.descriptionurl,
      author,
      license,
      licenseUrl: licenseUrl?.startsWith('https://') ? licenseUrl : null,
    })
    if (photos.size === 100) break
  }

  return [...photos.values()]
}

export function chooseMarketPhotos(photos, lastPhoto) {
  const remaining = photos.filter(photo => photo.id !== lastPhoto)
  const attempts = []
  while (remaining.length && attempts.length < 4) {
    const index = Math.floor(Math.random() * remaining.length)
    attempts.push(remaining.splice(index, 1)[0])
  }
  return attempts
}
