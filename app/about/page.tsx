import type { Metadata } from 'next';

import { AboutShow } from '@/components/pages/about-show';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Background, experience, and what Yashwardhan Singh Tomar is working on.',
  openGraph: { images: [{ url: '/api/og?title=About' }] }
};

export default function AboutPage() {
  return <AboutShow />;
}
