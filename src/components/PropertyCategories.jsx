import { ArrowRight } from "lucide-react";
import { categories } from "../data/properties";
import { useInView } from "../hooks/useInView";

export default function PropertyCategories() {
  const [ref, isInView] = useInView();

  return (
    <section className="section-padding" ref={ref}>
      <div className="container-custom">
        <div className={`text-center mb-14 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="section-subtitle">Browse by Category</p>
          <h2 className="section-title">Property Categories</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
          {categories.map((cat, i) => (
            <a
              key={cat.title}
              href="#properties"
              className={`group relative overflow-hidden rounded-sm aspect-[3/4] card-hover block
                ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 100}ms`, transitionDuration: "700ms" }}
            >
              <img
                src={cat.image}
                alt={cat.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-gold text-xs font-medium mb-1">{cat.count}+ Properties</p>
                <h3 className="font-display text-lg font-semibold text-white mb-2">{cat.title}</h3>
                <span className="inline-flex items-center gap-1 text-white/70 text-xs uppercase tracking-wider group-hover:text-gold transition-colors">
                  Explore <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
