/** True while building the pages' HTML, and in a browser that opened a page which arrived with its content.
 * Loading skeletons are skipped then, so they never replace text the visitor can already read. */
export const prerendered = import.meta.env.SSR || document.getElementById('root')?.hasAttribute('data-prerendered') === true;
