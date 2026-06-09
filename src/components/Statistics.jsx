import { useInView } from "../hooks/useInView";
import { useCountUp } from "../hooks/useCountUp";
import { useSite } from "../context/SiteContext";

function StatItem({ stat, isInView, delay }) {
  const count = useCountUp(stat.value, 2000, isInView);

  return (
    <div
      className={`text-center transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <p className="font-display text-4xl md:text-5xl font-bold text-gold mb-2">
        {count.toLocaleString("en-IN")}
        {stat.suffix}
      </p>
      <p className="text-white/70 text-sm uppercase tracking-wider">{stat.label}</p>
    </div>
  );
}

export default function Statistics() {
  const [ref, isInView] = useInView();
  const { settings } = useSite();

  return (
    <section className="py-16 md:py-20 bg-navy-light relative" ref={ref}>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      <div className="container-custom px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {settings.stats.map((stat, i) => (
            <StatItem key={stat.label} stat={stat} isInView={isInView} delay={i * 150} />
          ))}
        </div>
      </div>
    </section>
  );
}
