import { postingsApi, skillsApi } from '../../lib/endpoints';
import { useQuery } from '../../lib/useQuery';
import { Hero } from './Hero';
import { StatsStrip } from './StatsStrip';
import { HowItWorks } from './HowItWorks';
import { MatchFeature } from './MatchFeature';
import { FeatureGrid } from './FeatureGrid';
import { LatestPostings } from './LatestPostings';
import { FinalCta } from './FinalCta';

export default function LandingPage() {
  // İlanlar tek seferde çekilir; istatistik şeridi ve son ilanlar aynı veriyi kullanır.
  const postings = useQuery(() => postingsApi.all(), []);
  const skills = useQuery(() => skillsApi.all(), []);

  return (
    <div className="relative isolate overflow-x-clip">
      {/* Arka plan: yumuşak gradyan lekeleri */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 -top-32 size-[36rem] rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -right-32 top-[18rem] size-[30rem] rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -left-24 top-[70rem] size-[32rem] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -right-40 top-[130rem] size-[34rem] rounded-full bg-indigo-500/10 blur-3xl" />
      </div>

      <Hero />
      <div className="space-y-24 pb-24 sm:space-y-32 sm:pb-32">
        <StatsStrip postings={postings} skills={skills} />
        <HowItWorks />
        <MatchFeature />
        <FeatureGrid />
        <LatestPostings data={postings.data} loading={postings.loading} error={postings.error} reload={postings.reload} />
        <FinalCta />
      </div>
    </div>
  );
}
