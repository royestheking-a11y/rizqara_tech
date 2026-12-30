export type Scene = 'new-year' | 'language-day' | 'flag' | 'eid' | 'celebration';
export type Greeting = {
    id: string; scene: Scene; highlight?: string; title: string; title_bn?: string; message?: string; message_bn?: string;
    startsOn: string; endsOn: string; seconds?: number; isActive?: boolean;
};
type Words = Pick<Greeting, 'title' | 'title_bn' | 'message' | 'message_bn'>;

/** The designs, each with words to start from. */
export const scenes: Record<Scene, { en: string; bn: string; words: Words }> = {
    'new-year': { en: 'New Year', bn: 'নতুন বছর', words: { title: 'Happy New Year', title_bn: 'হ্যাপি নিউ ইয়ার',
        message: 'May the year ahead bring you good work, good health and good news. Warm wishes from RizQara Tech.', message_bn: 'নতুন বছর আপনার জন্য ভালো কাজ, সুস্থতা আর সুখবর নিয়ে আসুক। RizQara Tech পরিবারের শুভেচ্ছা।' } },
    'language-day': { en: '21 February', bn: '২১শে ফেব্রুয়ারি', words: { title: 'International Mother Language Day', title_bn: 'আন্তর্জাতিক মাতৃভাষা দিবস',
        message: 'We remember with respect everyone who gave their life for the Bangla language.', message_bn: 'বাংলা ভাষার জন্য যাঁরা জীবন দিয়েছেন, তাঁদের প্রতি আমাদের গভীর শ্রদ্ধা।' } },
    flag: { en: 'Independence or Victory Day', bn: 'স্বাধীনতা বা বিজয় দিবস', words: { title: 'Happy Independence Day', title_bn: 'স্বাধীনতা দিবসের শুভেচ্ছা',
        message: 'With respect to everyone who gave us a free Bangladesh.', message_bn: 'যাঁদের ত্যাগে পেয়েছি স্বাধীন বাংলাদেশ, তাঁদের প্রতি শ্রদ্ধা।' } },
    eid: { en: 'Eid or Ramadan', bn: 'ঈদ বা রমজান', words: { title: 'Eid Mubarak', title_bn: 'ঈদ মোবারক',
        message: 'Wishing you and your family a happy and peaceful Eid. From RizQara Tech.', message_bn: 'আপনার ও আপনার পরিবারের ঈদ কাটুক আনন্দে আর শান্তিতে। RizQara Tech পরিবারের শুভেচ্ছা।' } },
    celebration: { en: 'Any other happy day', bn: 'অন্য যেকোনো আনন্দের দিন', words: { title: 'A happy day to you', title_bn: 'আপনাকে শুভেচ্ছা',
        message: 'Thank you for being with us. From RizQara Tech.', message_bn: 'আমাদের সঙ্গে থাকার জন্য ধন্যবাদ। RizQara Tech পরিবারের শুভেচ্ছা।' } },
};
export const inBangla = (value: string) => value.replace(/\d/g, digit => '০১২৩৪৫৬৭৮৯'[+digit]);
