import { Link } from 'react-router-dom';
import pages from '../../../shared/international-pages.json';
import { SEO } from '../SEO';
import '../../styles/company-information.css';

export function InternationalPage({ page }: { page: typeof pages[number] }) {
    const arabic = page.locale === 'ar-AE';
    const alternatives = page.locale === 'en-US' ? [] : pages.filter(item => item.locale.endsWith('-AE'));

    return (
        <article className="rq-company-info" lang={page.locale} dir={arabic ? 'rtl' : 'ltr'}>
            <SEO
                title={page.title}
                description={page.description}
                canonical={`https://www.rizqara.tech${page.path}`}
                alternates={alternatives.map(item => ({ lang: item.locale, href: `https://www.rizqara.tech${item.path}` }))}
            />
            <header className="rq-company-hero">
                <div>
                    <p className="rq-company-label">{page.market}</p>
                    <h1>{page.title}</h1>
                    <p>{page.description}</p>
                    <Link className="rq-company-button" to="/contact">{page.contact}</Link>
                </div>
                <aside className="rq-company-facts">
                    <Link to="/case-studies">{page.work}</Link>
                    {alternatives.filter(item => item.locale !== page.locale).map(item => (
                        <Link key={item.locale} to={item.path} lang={item.locale}>
                            {item.locale === 'ar-AE' ? 'العربية' : 'English'}
                        </Link>
                    ))}
                </aside>
            </header>
            <section className="rq-company-section">
                <h2>{page.planningTitle}</h2>
                <ol className="rq-company-delivery">
                    {page.planning.map(step => <li key={step}>{step}</li>)}
                </ol>
            </section>
        </article>
    );
}
