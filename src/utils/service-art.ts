// Animated pictures drawn by scripts/draw-site-art.mjs, one per service category.
export const serviceArt = (categoryId: string) => `/images/services/art/${categoryId}.svg`;

/** The drawn picture stands in for the stock category photo. A picture uploaded in the admin is used as is. */
export const serviceImage = (image: string | undefined, categoryId: string | undefined) =>
  categoryId && (!image || image.startsWith('/images/services/premium/')) ? serviceArt(categoryId) : image;
