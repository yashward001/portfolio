import type { Metadata } from 'next';

import { ProjectsIndex } from '@/components/projects/projects-index';
import { getProjects } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Case studies in ML systems, LLM tooling, trading infrastructure, and full-stack products.',
  openGraph: {
    images: [{ url: '/api/og?title=Projects' }]
  }
};

export default function ProjectsPage() {
  // The index never shows the MDX body, so keep it out of the client payload.
  const projects = getProjects().map((p) => ({ ...p, content: '' }));
  return <ProjectsIndex projects={projects} />;
}
