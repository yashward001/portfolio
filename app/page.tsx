import { ForwardPass } from '@/components/home/forward-pass';
import { StartHere } from '@/components/home/start-here';
import { getProjects } from '@/lib/content';

export default function HomePage() {
  return (
    <>
      <ForwardPass />
      <StartHere projectCount={getProjects().length} />
    </>
  );
}
