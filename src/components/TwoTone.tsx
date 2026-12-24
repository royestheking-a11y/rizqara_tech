/** A section title in the site's two colours: the first part of the words dark, the rest maroon. */
export function TwoTone({ text, dark = .5 }: { text: string; dark?: number }) {
  const words = text.trim().split(/\s+/);
  const half = Math.ceil(words.length * dark);
  return <>{words.slice(0, half).join(' ')} <em>{words.slice(half).join(' ')}</em></>;
}
