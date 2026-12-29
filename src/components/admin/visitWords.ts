type Words = [en: string, bn: string];
const words: Record<string, Words> = {
    direct: ['Typed or saved link', 'সরাসরি লিংকে'], google: ['Google', 'Google'], bing: ['Bing', 'Bing'], search: ['Other search', 'অন্য সার্চ'], facebook: ['Facebook', 'Facebook'], instagram: ['Instagram', 'Instagram'], linkedin: ['LinkedIn', 'LinkedIn'], youtube: ['YouTube', 'YouTube'], whatsapp: ['WhatsApp', 'WhatsApp'], x: ['X (Twitter)', 'X (Twitter)'], ai: ['AI chat (ChatGPT and others)', 'এআই চ্যাট (ChatGPT ইত্যাদি)'], github: ['GitHub', 'GitHub'], clutch: ['Clutch', 'Clutch'], other: ['Other', 'অন্যান্য'],
    phone: ['Phone', 'ফোন'], tablet: ['Tablet', 'ট্যাবলেট'], computer: ['Computer', 'কম্পিউটার'],
    chrome: ['Chrome', 'Chrome'], safari: ['Safari', 'Safari'], firefox: ['Firefox', 'Firefox'], edge: ['Edge', 'Edge'], samsung: ['Samsung Internet', 'Samsung Internet'], opera: ['Opera', 'Opera'], in_app: ['Inside an app', 'অ্যাপের ভেতরে'],
    bn: ['Bangla', 'বাংলা'], en: ['English', 'ইংরেজি'],
    estimate_completed: ['Finished the cost estimate', 'খরচের হিসাব শেষ করেছেন'], estimate_shared: ['Copied the estimate link', 'হিসাবের লিংক কপি করেছেন'], booking_clicked: ['Clicked to book a call', 'কল বুক করতে চেপেছেন'], inquiry_sent: ['Sent an inquiry', 'বার্তা পাঠিয়েছেন'], whatsapp_clicked: ['Clicked WhatsApp', 'WhatsApp চেপেছেন'], phone_clicked: ['Clicked the phone number', 'ফোন নম্বর চেপেছেন'], email_clicked: ['Clicked the email', 'ইমেইল চেপেছেন'], academy_sample_click: ['Opened a course from the sample', 'নমুনা থেকে কোর্স খুলেছেন'], restaurant_quote_clicked: ['Asked for a restaurant quote', 'রেস্টুরেন্টের দাম জানতে চেপেছেন'], restaurant_inquiry_sent: ['Sent a restaurant inquiry', 'রেস্টুরেন্টের বার্তা পাঠিয়েছেন'], restaurant_scorecard_view: ['Saw the restaurant scorecard', 'রেস্টুরেন্ট স্কোরকার্ড দেখেছেন'],
};
export const visitWord = (key: string, bn: boolean) => words[key]?.[bn ? 1 : 0] || key;
export function countryName(code: string, bn: boolean) {
    try { return new Intl.DisplayNames(bn ? 'bn' : 'en', { type: 'region' }).of(code) || code; } catch { return code; }
}
export function duration(seconds: number, bn: boolean) {
    const number = (value: number) => value.toLocaleString(bn ? 'bn-BD' : 'en-US');
    const total = Math.round(seconds);
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return [minutes ? `${number(minutes)} ${bn ? 'মি.' : 'min'}` : '', rest || !minutes ? `${number(rest)} ${bn ? 'সে.' : 'sec'}` : ''].filter(Boolean).join(' ');
}
