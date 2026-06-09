import { Star, Quote } from "lucide-react";
import { testimonials } from "../data/properties";
import { useInView } from "../hooks/useInView";

export default function Testimonials() {
  const [ref, isInView] = useInView();

  return (
    <section className="section-padding bg-navy relative overflow-hidden" ref={ref}>
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold rounded-full blur-3xl" />
      </div>

      <div className="container-custom relative">
        <div className={`text-center mb-14 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="section-subtitle">Client Stories</p>
          <h2 className="section-title text-white">What Our Clients Say</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((item, i) => (
            <div
              key={item.id}
              className={`bg-white/5 backdrop-blur-sm border border-white/10 rounded-sm p-8 relative
                hover:bg-white/10 hover:border-gold/20 transition-all duration-500
                ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 150}ms`, transitionDuration: "700ms" }}
            >
              <Quote className="w-8 h-8 text-gold/30 mb-4" />
              <div className="flex gap-1 mb-4">
                {Array.from({ length: item.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-gold text-gold" />
                ))}
              </div>
              <p className="text-white/80 text-sm leading-relaxed mb-6 italic">"{item.text}"</p>
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-gold/30"
                  loading="lazy"
                />
                <div>
                  <p className="text-white font-semibold text-sm">{item.name}</p>
                  <p className="text-white/50 text-xs">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
