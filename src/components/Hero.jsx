import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useSite } from "../context/SiteContext";

export default function Hero() {
  const { settings } = useSite();
  const { hero } = settings;

  return (
    <section id="home" className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={hero.image}
          alt="Luxury real estate"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/60 to-navy/90" />
      </div>

      <div className="relative z-10 container-custom text-center px-4 sm:px-6">
        <p className="text-gold font-medium tracking-[0.3em] uppercase text-xs sm:text-sm mb-6 animate-fade-in-up">
          {hero.tagline}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-white leading-tight mb-6 animate-fade-in-up animation-delay-200">
          {hero.title}
          <br />
          <span className="gold-text">{hero.titleHighlight}</span>
        </h1>
        <p className="text-white/80 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-10 font-light animate-fade-in-up animation-delay-400">
          {hero.subtitle}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up animation-delay-600">
          <Link to="/properties" className="btn-primary w-full sm:w-auto">
            {hero.cta1}
          </Link>
          <Link to="/#sell-property" className="btn-outline w-full sm:w-auto">
            Sell Your Property
          </Link>
        </div>
      </div>

      <a
        href="#search"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 hover:text-gold transition-colors animate-bounce"
        aria-label="Scroll down"
      >
        <ChevronDown className="w-8 h-8" />
      </a>
    </section>
  );
}
