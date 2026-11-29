import type { Metadata } from 'next';

import { ContactShow } from '@/components/pages/contact-show';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch about ML and software engineering roles or collaborations.',
  openGraph: { images: [{ url: '/api/og?title=Contact' }] }
};

export default function ContactPage() {
  return <ContactShow />;
}
