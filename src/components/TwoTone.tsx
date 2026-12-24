/** A section title in the site's two colours: the first half of the words dark, the rest maroon. */
export function TwoTone({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  const half = Math.ceil(words.length / 2);
  return <>{words.slice(0, half).join(' ')} <em>{words.slice(half).join(' ')}</em></>;
}
