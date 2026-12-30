import { createElement, lazy, useState, type ComponentProps, type ComponentType } from 'react';

const KEY = 'rizqara_page_reloaded';

/** Like React's lazy(), for pages in their own file. Every release renames those files, so a tab opened before
 * the release asks for one that is gone. The tab then reloads once, which opens the same address in the new version.
 * After preload() the page appears at once, without an empty moment first. */
export const lazyPage = <Page extends ComponentType<any>>(load: () => Promise<{ default: Page }>) => {
  let loaded: Page | undefined;
  const Later = lazy(() => load().catch((error: unknown): Promise<{ default: Page }> => {
    let last: number;
    try {
      last = Number(sessionStorage.getItem(KEY));
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch { throw error; }
    // Still missing right after a reload: show the error page instead of reloading forever.
    if (Date.now() - last < 30_000) throw error;
    location.reload();
    return new Promise(() => {});
  }));
  // Chosen once per visit to the page, so a file that arrives meanwhile never restarts it.
  const Shown = (props: ComponentProps<Page>) => createElement(useState<ComponentType<any>>(() => loaded ?? Later)[0], props);
  return Object.assign(Shown, { preload: () => load().then(module => { loaded = module.default; }) });
};
