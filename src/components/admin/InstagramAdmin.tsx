import { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { type InstagramPost } from '../editorial/InstagramUpdates';

type ManagedPost = InstagramPost & { hidden: boolean };
type FeedStatus = { configured: boolean; syncFailed: boolean; syncedAt: string | null; posts: ManagedPost[] };

export function InstagramAdmin() {
    const [feed, setFeed] = useState<FeedStatus | null>(null);
    const [working, setWorking] = useState(false);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        apiRequest('instagram/admin', { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]) }).then(response => response.json()).then(setFeed)
            .catch(err => { if (!controller.signal.aborted) setError(err.message); });
        return () => controller.abort();
    }, [attempt]);

    async function change(path: string, options: RequestInit) {
        setWorking(true);
        setError('');
        try {
            await apiRequest(path, { ...options, signal: AbortSignal.timeout(15000) });
            const response = await apiRequest('instagram/admin');
            setFeed(await response.json());
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not update the feed.');
        } finally {
            setWorking(false);
        }
    }

    return <section className="rq-instagram-admin" aria-label="Instagram feed controls">
        <header>
            <div>
                <h3>Website Instagram feed</h3>
                <p>{feed?.configured ? (feed.syncedAt ? `Last synced ${new Date(feed.syncedAt).toLocaleString('en', { timeZone: 'Asia/Dhaka' })} (Dhaka)` : 'Waiting for the first sync.')
                    : feed ? 'Connect @rizqaratech through Meta and configure the token on the server.' : 'Loading feed settings…'}</p>
            </div>
            {feed?.configured && <button type="button" disabled={working} onClick={() => void change('instagram/admin/sync', { method: 'POST' })}>Sync now</button>}
        </header>
        {(error || feed?.syncFailed) && <p role="alert">{error || 'The last sync failed. The website is using the last saved posts.'}
            {!feed && <button type="button" onClick={() => { setError(''); setAttempt(value => value + 1); }}>Retry</button>}
        </p>}
        {feed?.posts.map(post => <article key={post.id}>
            <div>
                <a href={post.permalink} target="_blank" rel="noopener noreferrer">{post.caption?.slice(0, 140) || 'Open Instagram post'}</a>
                <p>{post.hidden ? 'Hidden on the website' : 'Visible on the website'}</p>
            </div>
            <button type="button" disabled={working} onClick={() => void change(`instagram/admin/${post.id}`, {
                method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hidden: !post.hidden }),
            })}>{post.hidden ? 'Show post' : 'Hide post'}</button>
        </article>)}
    </section>;
}
