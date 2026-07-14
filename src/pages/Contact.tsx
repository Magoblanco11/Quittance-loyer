import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Contact as ContactSection } from "@/components/Contact";
import { SEOHead } from "@/components/SEOHead";

const ContactPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="Contact — MaTaxeFoncière"
        description="Contactez l'équipe MaTaxeFoncière pour toute question sur la vérification ou la contestation de votre taxe foncière."
      />
      <Header />
      <main>
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;
