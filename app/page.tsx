// app/page.tsx
import {
  Navbar,
  HeroSection,
  FeaturesSection,
  StatsSection,
  TestimonialsSection,
  AppDownloadSection,
  FooterSection,
} from "@/components/shared/LandingComponents";

export default function HomePage() {
  return (
    <main className="overflow-x-hidden">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <TestimonialsSection />
      <AppDownloadSection />
      <FooterSection />
    </main>
  );
}
