import type { Metadata } from 'next';

import { ResumeShow } from '@/components/pages/resume-show';

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Resume of Yashwardhan Singh Tomar.',
  openGraph: {
    images: [{ url: '/api/og?title=Resume' }]
  }
};

export default function ResumePage() {
  return <ResumeShow />;
}
