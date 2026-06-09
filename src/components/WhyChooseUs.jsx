import { ShieldCheck, Eye, Users, MapPin, Handshake } from "lucide-react";
import { whyChooseUs } from "../data/properties";
import { useInView } from "../hooks/useInView";

const iconMap = { ShieldCheck, Eye, Users, MapPin, Handshake };

export default function WhyChooseUs() {
  const [ref, isInView] = useInView();

  return (
    <section className="section-padding bg-navy relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gold rounded-full blur-3xl" />
      </div>

      <div className="container-custom relative" ref={ref}>
        <div className={`text-center mb-14 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="section-subtitle">Why Laxmi Estate</p>
          <h2 className="section-title text-white">Why Choose Us</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {whyChooseUs.map((item, i) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={item.title}
                className={`text-center p-6 rounded-sm border border-white/10 bg-white/5 backdrop-blur-sm
                  hover:bg-white/10 hover:border-gold/30 transition-all duration-500
                  ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-14 h-14 mx-auto mb-5 rounded-sm bg-gold/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-gold" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white mb-3">{item.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
