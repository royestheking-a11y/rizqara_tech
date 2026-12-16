import type { MockupVariant } from '../components/trust/ProductMockup';
import data from './client-stories.json';

// Client case studies, written from what the RizQara team described.
// The text lives in client-stories.json (also used for server-rendered SEO text).
// Client names are left out until each client agrees to be named.
//
// Visuals: each story shows a code-drawn "Illustrative design" until a real
// screenshot exists. To use a real screenshot, put the file in
// public/images/case-studies/ and set "screenshot" (and "screenshotAlt") on that story in client-stories.json.
export type Localized = { en: string; bn: string };
export type ClientStory = {
  id: string;
  variant: MockupVariant;
  mockupLabel: string;
  screenshot?: string;
  screenshotAlt?: Localized;
  client?: { name: string; url?: string };
  industry: Localized;
  title: Localized;
  problem: Localized;
  built: Localized;
  result?: Localized;
};

export const clientStories = data.stories as ClientStory[];
export const workingPrinciples = data.principles as Array<{ title: Localized; text: Localized }>;
