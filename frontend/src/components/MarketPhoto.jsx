import { useEffect, useRef, useState } from 'react'
import { chooseMarketPhotos, getMarketPhotos } from './marketPhotos.js'

const LAST_PHOTO = 'stox-last-market-photo'
let previousPhoto

function creditText(html) {
  const template = document.createElement('template')
  template.innerHTML = html ?? ''
  return template.content.textContent.trim()
}

export default function MarketPhoto() {
  const [choices, setChoices] = useState([])
  const [status, setStatus] = useState('loading')
  const timeout = useRef(null)
  const photo = choices[0]

  useEffect(() => {
    let last = previousPhoto
    try { last = sessionStorage.getItem(LAST_PHOTO) ?? last } catch { /* Storage is optional. */ }
    const controller = new AbortController()
    timeout.current = setTimeout(() => {
      controller.abort()
      setStatus('error')
    }, 18000)

    getMarketPhotos(controller.signal)
      .then(photos => {
        if (controller.signal.aborted) return
        const selection = chooseMarketPhotos(photos, last)
        if (!selection.length) throw new Error('No matching images')
        setChoices(selection)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        clearTimeout(timeout.current)
        setStatus('error')
      })

    return () => {
      clearTimeout(timeout.current)
      controller.abort()
    }
  }, [])

  function handleLoad() {
    clearTimeout(timeout.current)
    previousPhoto = photo.id
    try { sessionStorage.setItem(LAST_PHOTO, photo.id) } catch { /* Storage is optional. */ }
    setStatus('ready')
  }

  function handleImageError() {
    if (choices.length > 1) {
      setChoices(choices.slice(1))
    } else {
      clearTimeout(timeout.current)
      setStatus('error')
    }
  }

  return (
    <figure className="market-photo">
      <div className="market-photo-frame">
        {status !== 'ready' && (
          <span role="status">
            {status === 'loading' ? 'Loading market photo…' : 'Market photo unavailable.'}
          </span>
        )}
        {photo && status !== 'error' && (
          <img
            key={photo.id}
            src={photo.src}
            alt={photo.description}
            className={status === 'ready' ? 'is-ready' : undefined}
            onLoad={handleLoad}
            onError={handleImageError}
          />
        )}
      </div>
      {status === 'ready' && (
        <figcaption>
          <a href={photo.source}>{photo.description}</a>
          {photo.author && ` · ${creditText(photo.author)}`} ·{' '}
          {photo.licenseUrl ? <a href={photo.licenseUrl}>{photo.license}</a> : photo.license}
        </figcaption>
      )}
    </figure>
  )
}
