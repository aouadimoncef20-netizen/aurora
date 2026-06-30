import { useEffect } from 'react';

export function useSEO({ title, description, image, url }) {
  useEffect(() => {
    const siteName = 'Aurora';
    const fullTitle = title ? `${title} — ${siteName}` : `${siteName} — Video Discovery Platform`;
    const desc = description || 'A reimagined video discovery platform with a magazine-inspired editorial layout.';
    const img = image || '/logo512.png';
    const fullUrl = url || window.location.href;

    document.title = fullTitle;

    const setMeta = (name, content) => {
      let el = document.querySelector(`meta[property="${name}"], meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        if (name.startsWith('og:') || name.startsWith('twitter:')) {
          el.setAttribute('property', name);
        } else {
          el.setAttribute('name', name);
        }
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('description', desc);
    setMeta('og:title', fullTitle);
    setMeta('og:description', desc);
    setMeta('og:image', img);
    setMeta('og:url', fullUrl);
    setMeta('og:type', 'website');
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', desc);
    setMeta('twitter:image', img);

    // JSON-LD
    let script = document.querySelector('#seo-jsonld');
    if (!script) {
      script = document.createElement('script');
      script.id = 'seo-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteName,
      url: window.location.origin,
      description: desc,
    });
  }, [title, description, image, url]);
}
