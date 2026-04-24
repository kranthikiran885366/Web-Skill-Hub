import PageShell from "@/components/layout/PageShell.jsx";
import Hero from "@/components/home/Hero.jsx";
import Stats from "@/components/home/Stats.jsx";
import WhyChoose from "@/components/home/WhyChoose.jsx";
import Categories from "@/components/home/Categories.jsx";
import Companies from "@/components/home/Companies.jsx";
import FeaturedJobs from "@/components/home/FeaturedJobs.jsx";
import RecruiterCTA from "@/components/home/RecruiterCTA.jsx";
import Testimonials from "@/components/home/Testimonials.jsx";
import NewsletterBand from "@/components/home/NewsletterBand.jsx";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Stats />
      <WhyChoose />
      <Categories />
      <FeaturedJobs />
      <Testimonials />
      <Companies />
      <RecruiterCTA />
      <NewsletterBand />
    </PageShell>
  );
}
