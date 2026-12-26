import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, Check, Gift } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { SEO } from '../SEO';
import { TwoTone } from '../TwoTone';
import { claimLink, countOffer, lastDate, offerLines, offerPath, timeLeft, useOffers, type Offer } from '../../utils/offers';
import '../../styles/offers.css';

export function OfferCard({ offer, bn, chosen = false, preview = false }: { offer: Offer; bn: boolean; chosen?: boolean; preview?: boolean }) {
    const say = (en?: string, bangla?: string) => (bn && bangla) || en || '';
    const lines = offerLines(say(offer.includes, offer.includes_bn));
    const Title = preview ? 'h4' : 'h2';
    return (
        <article className="rq-offer" data-tone={offer.tone || 'maroon'} data-chosen={chosen || undefined}>
            <div className="rq-offer-top">
                {offer.image ? <img src={offer.image} alt="" loading="lazy" decoding="async" /> : <Gift className="rq-offer-gift" aria-hidden="true" />}
                <strong className="rq-offer-badge">{say(offer.badge, offer.badge_bn)}</strong>
            </div>
            <div className="rq-offer-body">
                <span className="rq-offer-days">{offer.endsOn && timeLeft(offer, bn)}</span>
                <Title>{say(offer.title, offer.title_bn)}</Title>
                <p>{say(offer.description, offer.description_bn)}</p>
                {lines.length > 0 && <ul>{lines.map(line => <li key={line}><Check aria-hidden="true" />{line}</li>)}</ul>}
                <span className="rq-offer-date"><CalendarDays aria-hidden="true" />{bn ? 'শেষ তারিখ' : 'Last date'}: {offer.endsOn && lastDate(offer, bn)}</span>
                {preview ? <span className="rq-offer-claim">{bn ? 'WhatsApp-এ অফারটা নিন' : 'Get this offer on WhatsApp'}</span>
                    : <a className="rq-offer-claim" href={claimLink(offer, bn)} target="_blank" rel="noopener noreferrer" onClick={() => countOffer(offer, 'claim')}>{bn ? 'WhatsApp-এ অফারটা নিন' : 'Get this offer on WhatsApp'}</a>}
            </div>
        </article>
    );
}

export function OffersPage() {
    const bn = useData().language === 'bn';
    const { slug } = useParams();
    const { offers, status } = useOffers();
    const seen = useRef(new Set<string>());
    const chosen = offers.find(offer => slug && [offer.slug, offer.id].includes(slug));
    const list = chosen ? [chosen, ...offers.filter(offer => offer !== chosen)] : offers;

    // An offer opened by its own link counts for that offer; the page counts for all of them.
    useEffect(() => {
        for (const offer of chosen ? [chosen] : offers) {
            if (seen.current.has(offer.id)) continue;
            seen.current.add(offer.id);
            countOffer(offer, 'view');
        }
    }, [offers, chosen]);

    return (
        <section className="rq-offers container mx-auto px-6">
            <SEO
                title={chosen ? `${chosen.title}: ${chosen.badge} | RizQara Tech` : 'Offers on Websites, Software and Marketing | RizQara Tech'}
                description={chosen?.description || 'Current offers from RizQara Tech on websites, software, apps and digital marketing, with what you get and the last date.'}
                canonical={'https://www.rizqara.tech' + (chosen ? offerPath(chosen) : '/offers')}
                {...(chosen?.image ? { image: new URL(chosen.image, 'https://www.rizqara.tech').href } : {})}
            />
            <header>
                <h1 className="rq-title"><TwoTone text={bn ? 'এখনকার অফার' : 'Offers running now'} /></h1>
                {offers.length > 0 && <p>{bn ? 'কী পাবেন আর কবে শেষ, সব এখানে লেখা আছে। পছন্দ হলে WhatsApp-এ জানান।' : 'What you get and when it ends is written on each one. Message us on WhatsApp to take it.'}</p>}
            </header>
            {slug && status === 'ready' && !chosen && offers.length > 0 && <p className="rq-offers-note" role="status">{bn ? 'ওই অফারটা শেষ হয়ে গেছে। এখন যেগুলো চলছে:' : 'That offer has ended. These are running now:'}</p>}
            {offers.length > 0 ? <div className="rq-offers-grid" data-single={offers.length === 1 || undefined}>
                {list.map(offer => <OfferCard key={offer.id} offer={offer} bn={bn} chosen={offer === chosen} />)}
            </div> : <div className="rq-offers-empty" role="status">
                {status === 'loading' ? <p>{bn ? 'অফার লোড হচ্ছে…' : 'Loading offers…'}</p>
                    : status === 'error' ? <p>{bn ? 'অফার আনা যায়নি। একটু পরে পেজটা আবার খুলুন।' : 'The offers could not be loaded. Please open this page again shortly.'}</p> : <>
                        <Gift aria-hidden="true" />
                        <h2>{bn ? 'এখন কোনো অফার চলছে না' : 'No offer is running right now'}</h2>
                        <p>{bn ? 'আপনার কী দরকার জানান, আমরা খরচের হিসাব দেব।' : 'Tell us what you need and we will prepare a quote.'}</p>
                        <Link to="/contact">{bn ? 'যোগাযোগ করুন' : 'Contact us'}</Link>
                    </>}
            </div>}
        </section>
    );
}
