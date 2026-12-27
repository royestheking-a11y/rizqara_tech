import catalog from '../../shared/service-catalog.json';

// These categories show real screens on the devices; the others use the category photo.
const withScreens: Record<string, string> = {
  'software-web-development': '/images/real/service-web-elite.webp',
  'business-management-solutions': '/images/real/service-business-pizzora.webp',
  'mobile-application-development': '/images/real/service-mobile-apps.webp',
  'ai-automation': '/images/real/service-ai.webp',
  'uiux-creative-design': '/images/real/service-design-glow.webp',
  'digital-marketing-growth': '/images/real/service-marketing.webp',
  'enterprise-custom-solutions': '/images/real/service-enterprise-hushhawk.webp',
};
export const serviceArt = (categoryId: string) =>
  withScreens[categoryId] ?? `/images/services/premium/${catalog.categories.find(category => category.id === categoryId)?.imageKey}-v1.webp`;

/** A picture uploaded in the admin is used as is. */
export const serviceImage = (image: string | undefined, categoryId: string | undefined) =>
  categoryId && (!image || image.startsWith('/images/services/premium/')) ? serviceArt(categoryId) : image;
