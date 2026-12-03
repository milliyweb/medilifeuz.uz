/** External sources must not carry credentials in their URL or target local hosts. */
export function priceSourceUrl(source: string): URL {
  const url = new URL(source);
  const host = url.hostname.toLowerCase();
  if (url.protocol !== 'https:' || url.username || url.password || url.port && url.port !== '443' ||
      !host.includes('.') || /^[\d.]+$/.test(host) || host.startsWith('[') ||
      /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(host)) {
    throw new Error('Manba uchun ochiq HTTPS domen manzilini kiriting');
  }
  return url;
}

export async function boundedPriceResponse(response: Response): Promise<Uint8Array> {
  const maximum = 20 * 1024 * 1024;
  if (Number(response.headers.get('content-length')) > maximum) throw new Error('Manba fayli 20 MB dan katta');
  if (!response.body) throw new Error('Manba javobi bo‘sh');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      length += next.value.length;
      if (length > maximum) {
        await reader.cancel();
        throw new Error('Manba fayli 20 MB dan katta');
      }
      chunks.push(next.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}