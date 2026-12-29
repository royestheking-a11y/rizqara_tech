import { useData } from '../../context/DataContext';
import { SEO } from '../SEO';
import { PremiumComparison, SectionTitle } from '../premium/UIComponents';
import { Guarantee } from '../trust/Guarantee';
import { WhyChoose, whyChooseSchema } from '../trust/WhyChoose';

/** Two sections that used to be on the homepage, each on a page of its own. */
export function WhyChooseUsPage() {
    const bn = useData().language === 'bn';
    return (
        <section className="rq-promise-page container mx-auto px-6">
            <SEO title="Why Choose RizQara Tech | Software Company in Bangladesh" description="One team for your logo, website, app, SEO and marketing. You approve the design before we code, and maintenance is free for one year after delivery." canonical="https://www.rizqara.tech/why-choose-us" schema={whyChooseSchema} />
            <SectionTitle title={bn ? 'কেন RizQara Tech বেছে নেবেন' : 'Why choose RizQara Tech'} subtitle={bn ? 'এক টিম, আপনার পছন্দমতো কাজ, আর লাইভের পরেও পাশে থাকা।' : 'One team, work done your way, and help that continues after launch.'} as="h1" />
            <PremiumComparison />
            <WhyChoose bn={bn} />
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
