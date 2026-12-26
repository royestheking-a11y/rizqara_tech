import { useData } from '../../context/DataContext';
import { SEO } from '../SEO';
import { PremiumComparison, SectionTitle } from '../premium/UIComponents';
import { Guarantee } from '../trust/Guarantee';

/** Two sections that used to be on the homepage, each on a page of its own. */
export function WhyChooseUsPage() {
    const bn = useData().language === 'bn';
    return (
        <section className="rq-promise-page container mx-auto px-6">
            <SEO title="Why Choose Us | RizQara Tech" description="Four things you will notice when you work with RizQara Tech: one team, safety planned early, clear updates and support after launch." canonical="https://www.rizqara.tech/why-choose-us" />
            <SectionTitle title={bn ? 'কেন আমাদের নির্বাচন করবেন' : 'Why Choose Us'} subtitle={bn ? 'আমাদের সঙ্গে কাজ করলে চারটা জিনিস আলাদা লাগবে।' : 'Four things you will notice when you work with us.'} as="h1" />
            <PremiumComparison />
        </section>
    );
}

export function GuaranteePage() {
    const { language, t } = useData();
    return (
        <section className="rq-promise-page container mx-auto px-6">
            <SEO title="The RizQara Guarantee | RizQara Tech" description="What RizQara Tech promises on every project, and what costs extra. All of it is written down before we start." canonical="https://www.rizqara.tech/guarantee" />
            <SectionTitle title={t('trustGuarantee')} subtitle={t('trustSubtitle')} as="h1" />
            <Guarantee bn={language === 'bn'} />
        </section>
    );
}
