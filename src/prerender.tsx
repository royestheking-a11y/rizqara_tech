import { renderToPipeableStream, type PipeableStream } from 'react-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import { StaticRouter } from 'react-router-dom';
import { AppContent } from './App';

/** Writes one page as plain HTML, with the content that ships in the bundle. Used only while building. */
export const renderPath = (path: string, output: Parameters<PipeableStream['pipe']>[0], onError: (error: unknown) => void) => {
  const stream = renderToPipeableStream(
    <HelmetProvider context={{}}><StaticRouter location={path}><AppContent /></StaticRouter></HelmetProvider>,
    { onAllReady: () => stream.pipe(output), onError },
  );
};
