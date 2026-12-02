import { officialSocialLinks } from '../data/social-links';
import React from 'react';
import { Helmet } from 'react-helmet-async';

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
    title,
    description,
    keywords,
    canonical,
    image = 'https://www.rizqara.tech/og-image.png',
    type = 'website',
    schema,
    noIndex = false,
    alternates = []
}) => {
    const fullTitle = title.includes('|') ? title : `${title} | RizQara Tech`; // Auto-append brand if missing
    
    // Default Organization Schema
    const defaultSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "RizQara Tech",
        "url": "https://www.rizqara.tech",
        "logo": "https://www.rizqara.tech/images/brand/rizqara-official.png",
        "sameAs": [
            officialSocialLinks.facebook,
            "https://x.com/Rizqaratech",
            officialSocialLinks.instagram,
            "https://linkedin.com/company/rizqara-tech",
            "https://medium.com/@rizqaratech",
            "https://www.youtube.com/@rizqaratech"
        ]
    };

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
                {JSON.stringify(schema || defaultSchema)}
            </script>
        </Helmet>
    );
};
