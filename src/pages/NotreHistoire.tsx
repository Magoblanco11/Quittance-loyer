import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FounderStory } from "@/components/FounderStory";
import { SEOHead } from "@/components/SEOHead";

const NotreHistoire = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="Notre Histoire — MaTaxeFoncière"
        description="Découvrez l'histoire de MaTaxeFoncière, créé par Nicolas Trochoux. Service indépendant, transparent et conforme DGFiP."
      />
      <Header />
      <main>
        <FounderStory />
      </main>
      <Footer />
    </div>
  );
};

export default NotreHistoire;
