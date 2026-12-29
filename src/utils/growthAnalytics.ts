import { recordAction } from './visit';

const campaignKey = 'rizqara_hot_plate_source';
const campaignSources = ['facebook', 'instagram', 'linkedin', 'case_study'];

export function rememberScorecardCampaign() {
    const params = new URLSearchParams(window.location.search);
    const source = params.get('utm_source');
    try {
        if (params.get('utm_campaign') === 'hot_plate_walkthrough' && source && campaignSources.includes(source)) {
            sessionStorage.setItem(campaignKey, source);
        }
    } catch { /* The scorecard works without analytics storage. */ }
}

export function trackGrowth(action: 'estimate_completed' | 'estimate_shared' | 'booking_clicked' | 'inquiry_sent' | 'academy_sample_click' | 'restaurant_quote_clicked' | 'restaurant_inquiry_sent' | 'restaurant_scorecard_view') {
    let source: string | null = null;
    try { source = action.startsWith('restaurant_') ? sessionStorage.getItem(campaignKey) : null; } catch { /* The action still counts. */ }
    recordAction(action, source && campaignSources.includes(source) ? source : null);
}
