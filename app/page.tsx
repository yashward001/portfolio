import { HomeShow } from '@/components/home/home-show';
import { getProjects } from '@/lib/content';

export default function HomePage() {
  // The home page never renders MDX bodies, so keep them out of the client payload.
  const projects = getProjects().map((p) => ({ ...p, content: '' }));
  return <HomeShow projects={projects} />;
}
