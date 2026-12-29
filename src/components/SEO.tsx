import siteSeo from '../../shared/site-seo.json';
import socialProfiles from '../../shared/social-profiles.json';
import React from 'react';
import { Helmet } from 'react-helmet-async';

const defaultSchema = { ...siteSeo.organization, sameAs: socialProfiles };

// The same rules as metaDescription and metaTitle in server/render.js.
const metaDescription = (value: string) => {
    const text = value.replace(/\s+/g, ' ').trim();
    if (text.length <= 160) return text;
    const sentence = text.slice(0, 160).match(/^.{70,}[.!?।](?=\s)/);
    return sentence ? sentence[0] : text.slice(0, 157).replace(/\s+\S*$/, '').replace(/[,;:\s–—-]+$/, '') + '…';
};
const metaTitle = (value: string) => value.replace(/\s+/g, ' ').trim().replace(/\s*[-–|]\s*rizqara tech\s*(?=\|)/i, ' ');

type SEOProps = {
    title: string;
    description: string;
    keywords?: string;
    canonical?: string;
    image?: string;
    type?: string;
    schema?: object;
    noIndex?: boolean;
    alternates?: { lang: string; href: string }[];
};

export const SEO: React.FC<SEOProps> = ({
    title: givenTitle,
    description: givenDescription,
    keywords,
    canonical,
    image = 'https://www.rizqara.tech/images/brand/share-card.png',
    type = 'website',
    schema,
    noIndex = false,
    alternates = []
}) => {
    const title = metaTitle(givenTitle);
    const description = metaDescription(givenDescription || '');
    const fullTitle = title.includes('|') ? title : `${title} | RizQara Tech`; // Auto-append brand if missing
    
    return (
        <Helmet>
            {/* Primary Meta Tags */}
            <title>{fullTitle}</title>
            <meta name="robots" content={noIndex || title.toLowerCase().includes('not found') ? 'noindex' : 'index, follow'} />
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}
            {canonical && <link rel="canonical" href={canonical} />}

            {alternates.map(({ lang, href }) => <link key={lang} rel="alternate" hrefLang={lang} href={href} />)}

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={type} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={image} />
            {canonical && <meta property="og:url" content={canonical} />}

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={image} />

            {/* Structured Data */}
            <script type="application/ld+json">
                {JSON.stringify(schema || (canonical === siteSeo.website.url ? [defaultSchema, siteSeo.website] : defaultSchema))}
            </script>
        </Helmet>
    );
};
