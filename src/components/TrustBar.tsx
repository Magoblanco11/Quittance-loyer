import { Shield, FileCheck, CreditCard } from "lucide-react";

export const TrustBar = () => {
  const trustItems = [
    { icon: Shield, label: "Conforme RGPD" },
    { icon: FileCheck, label: "Sources officielles (INSEE, ADEME)" },
    { icon: CreditCard, label: "0 € si pas d'économie" },
  ];

  return (
    <section className="py-6 bg-muted/40 border-y border-border/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 max-w-3xl mx-auto">
          {trustItems.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-center gap-2 text-muted-foreground"
            >
              <item.icon className="w-5 h-5 text-primary shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
