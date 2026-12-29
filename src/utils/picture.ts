import made from '../data/image-sizes.json';

const sizesOf = made as Record<string, number[]>;

/**
 * Attributes for an <img>: the browser picks the smallest copy that is sharp enough.
 * `shown` is how wide the picture appears, as in the HTML `sizes` attribute.
 * Pictures without copies, such as admin uploads, are used as they are.
 */
export function picture(src: string | undefined, shown: string) {
  const entry = src ? sizesOf[src] : undefined;
  if (!src || !entry) return { src };
  const [full, ...widths] = entry;
  const copy = (width: number) => `/images/sizes/${src.replace(/^\/(images\/)?/, '').replace(/\.\w+$/, '')}-${width}.webp`;
  const files = widths.map(width => `${copy(width)} ${width}w`);
  if (!widths.includes(full)) files.push(`${src} ${full}w`);
  return { sizes: shown, srcSet: files.join(', '), src: widths.includes(full) ? copy(full) : src };
}
