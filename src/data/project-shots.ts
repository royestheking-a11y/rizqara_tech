// Real RizQara project images (same files as the Projects page), used in place of stock art.
export type ProjectShot = { name: string; image: string };
// Keyed by the default slide image, so the match survives reordering slides in the admin.
export const heroShots: Record<string, ProjectShot> = {
  '/images/carousel/product-launch.webp': { name: 'GoFresh', image: 'https://res.cloudinary.com/dhutfywg2/image/upload/f_auto,q_auto,w_1400/v1773953663/rizqaratech/uploads/fv3tng9dmf7tfuagbnzb.jpg' },
  '/images/carousel/workflow-automation.webp': { name: 'Judi', image: 'https://res.cloudinary.com/dhutfywg2/image/upload/f_auto,q_auto,w_1400/v1776865118/rizqaratech/uploads/uibj8xo7ulhpo3cz9pdk.jpg' },
  '/images/carousel/brand-design.webp': { name: 'Savorelle', image: 'https://res.cloudinary.com/dhutfywg2/image/upload/f_auto,q_auto,w_1400/v1773952196/rizqaratech/uploads/uvfresxrgnqkirnpgy0o.jpg' },
};
export const pathShots: ProjectShot[] = [
  { name: 'RizQara Shop', image: 'https://res.cloudinary.com/dhutfywg2/image/upload/f_auto,q_auto,w_1400/v1773483390/rizqaratech/uploads/lm7wzl7xgso3q9ojpjip.jpg' },
  { name: 'Restaurant management', image: 'https://res.cloudinary.com/dhutfywg2/image/upload/f_auto,q_auto,w_1400/v1773950813/rizqaratech/uploads/k2mxuitx5pyrpw8vq9c6.jpg' },
  { name: 'Techno Care Academy', image: 'https://res.cloudinary.com/dhutfywg2/image/upload/f_auto,q_auto,w_1400/v1767771815/rizqaratech/uploads/m4f9iulr7237ln0sztvg.jpg' },
];
