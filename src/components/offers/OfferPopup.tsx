import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { offerPath, timeLeft, useOffers } from '../../utils/offers';
import '../../styles/offers.css';

const KEY = 'rizqara_offer_closed';
const REST = 7 * 86400000;
const closedRecently = (id: string) => {
    try { const saved = JSON.parse(localStorage.getItem(KEY) || '{}'); return saved.id === id && Date.now() - saved.at < REST; } catch { return false; }
};
const quiet = /^\/(offers|contact|estimate|privacy-policy|terms-of-service)(\/|$)/;

/** A small card in the corner. It never covers the page, waits until the visitor has read a little, and stays away for a week once closed. */
export function OfferPopup() {
    const bn = useData().language === 'bn';
    const { pathname } = useLocation();
    const { offers } = useOffers();
    const [waited, setWaited] = useState(false);
    const [closed, setClosed] = useState(false);
    const offer = offers.find(item => item.popup);

    useEffect(() => {
        if (!offer || waited) return;
        const start = Date.now();
        const timer = setInterval(() => {
            // The cookie question comes first.
            if (Date.now() - start >= 8000 && window.scrollY > 500 && localStorage.getItem('rizqara_cookie_consent') !== null) setWaited(true);
        }, 1000);
        return () => clearInterval(timer);
    }, [offer, waited]);

    if (!offer || !waited || closed || quiet.test(pathname) || closedRecently(offer.id)) return null;
    const close = () => {
        setClosed(true);
        try { localStorage.setItem(KEY, JSON.stringify({ id: offer.id, at: Date.now() })); } catch { /* It stays closed for this visit. */ }
    };
    return (
        <aside className="rq-offer-pop" data-tone={offer.tone || 'maroon'} aria-label={bn ? 'অফার' : 'Offer'}>
            <strong className="rq-offer-pop-badge">{(bn && offer.badge_bn) || offer.badge}</strong>
            <div>
                <span>{timeLeft(offer, bn)}</span>
                <p>{(bn && offer.title_bn) || offer.title}</p>
                <Link to={offerPath(offer)} onClick={close}>{bn ? 'অফারটা দেখুন' : 'See the offer'}</Link>
            </div>
            <button type="button" onClick={close} aria-label={bn ? 'অফার বন্ধ করুন' : 'Close the offer'}><X size={17} aria-hidden="true" /></button>
        </aside>
    );
}
