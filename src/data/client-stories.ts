import data from './client-stories.json';

// Client case studies, written from what the RizQara team described.
// The text lives in client-stories.json (also used for server-rendered SEO text).
// Name a client only once they agree to it.
//
// Visuals: "screenshot" is the client's real product and needs no label. A story without one shows "picture", an example screen labelled as one, until it exists. To use a real screenshot, put the file in
// public/images/case-studies/ and set "screenshot" (and "screenshotAlt") on that story in client-stories.json.
export type Localized = { en: string; bn: string };
export type ClientStory = {
  id: string;
  picture: string;
  pictureAlt: Localized;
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
