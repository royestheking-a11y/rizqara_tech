import { MessageCircle } from 'lucide-react';
import { groupIsOpen, groupLink } from './courses';

export function FreeLessons({ bn, topic }: { bn: boolean; topic?: string }) {
  return (
    <section className="rq-free-lessons" aria-labelledby="free-lessons-title">
      <div>
        <h2 id="free-lessons-title">{bn ? 'ফ্রি লেসন শিখতে WhatsApp গ্রুপে যোগ দিন' : 'Join our WhatsApp group for free lessons'}</h2>
        <p>{topic
          ? (bn ? 'এই কোর্সটি তৈরি হচ্ছে। ফ্রি লেসন আর কোর্স শুরুর খবর গ্রুপে জানানো হবে।' : 'This course is being prepared. We share free lessons in the group and will announce there when the course opens.')
          : (bn ? 'ফ্রি লেসন আর নতুন কোর্স শুরুর খবর গ্রুপে জানানো হবে।' : 'We share free lessons and new course announcements in the group.')}
          {!groupIsOpen && (bn ? ' আমাদের মেসেজ দিন, আমরা আপনাকে যুক্ত করে নেবো।' : ' Message us and we will add you.')}</p>
      </div>
      <a href={groupLink(topic)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden="true" /> {groupIsOpen ? (bn ? 'গ্রুপে যোগ দিন' : 'Join the group') : (bn ? 'WhatsApp-এ মেসেজ দিন' : 'Message us on WhatsApp')}</a>
    </section>
  );
}
