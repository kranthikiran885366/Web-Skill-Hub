import PageShell from "@/components/layout/PageShell.jsx";
import Hero from "@/components/home/Hero.jsx";
import Categories from "@/components/home/Categories.jsx";
import Companies from "@/components/home/Companies.jsx";
import FeaturedJobs from "@/components/home/FeaturedJobs.jsx";
import Stats from "@/components/home/Stats.jsx";
import RecruiterCTA from "@/components/home/RecruiterCTA.jsx";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Stats />
      <Categories />
      <Companies />
      <FeaturedJobs />
      <RecruiterCTA />
    </PageShell>
  );
}
