import list from '../../../shared/courses.json';
import settings from '../../../shared/academy.json';

type Text = { en: string; bn: string };
export type CatalogCourse = {
  slug: string; group: string; level: string; vendor?: string;
  title: Text; summary: Text; who: Text; project: Text; lessons: string[][]; tools: string[];
};

export const catalogCourses = list as CatalogCourse[];
export const courseGroups: Record<string, Text> = {
  ai: { en: 'AI and automation', bn: 'এআই ও অটোমেশন' },
  'ai-tools': { en: 'AI tools', bn: 'এআই টুল' },
  development: { en: 'Development', bn: 'ডেভেলপমেন্ট' },
  marketing: { en: 'Marketing', bn: 'মার্কেটিং' },
  creative: { en: 'Design and video', bn: 'ডিজাইন ও ভিডিও' },
};
export const levels: Record<string, string> = { Beginner: 'একদম শুরু থেকে', Intermediate: 'মাঝারি', Advanced: 'অ্যাডভান্সড', 'All levels': 'সবার জন্য' };
export const coursePath = (id: string) => '/academy/courses/' + encodeURIComponent(id);
export const courseCover = (slug: string) => `/images/academy/courses/${slug}.svg`;

/** The free lesson group. Until its invite link is set in shared/academy.json, people message us to be added. */
export const groupIsOpen = Boolean(settings.whatsappGroup);
export const groupLink = (topic?: string) => settings.whatsappGroup
  || `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(`Assalamu alaikum, I want to join the free lesson group${topic ? ` for the ${topic}` : ''}.`)}`;

const origin = 'https://www.rizqara.tech';
/** Matches courseSeo in server/render.js, which writes the same tags for search engines. */
export const courseSeo = (course: CatalogCourse) => {
  const url = origin + coursePath(course.slug), image = `${origin}/images/academy/courses/${course.slug}.jpg`;
  return {
    url, image, title: `${course.title.en} in Bangladesh (${course.title.bn}) | RizQara Tech Academy`, description: course.summary.en,
    schema: {
      '@context': 'https://schema.org', '@type': 'Course', name: course.title.en, alternateName: course.title.bn, description: course.summary.en, url, image,
      educationalLevel: course.level, inLanguage: ['bn', 'en'], teaches: course.lessons.map(([en]) => en),
      provider: { '@type': 'Organization', name: 'RizQara Tech', url: origin },
    },
  };
};
