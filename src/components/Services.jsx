import { Home } from "lucide-react";
import { useInView } from "../hooks/useInView";
import { useServices } from "../context/ServicesContext";

export default function Services() {
  const [ref, isInView] = useInView();
  const { section, services, loading } = useServices();

  return (
    <section id="services" className="section-padding" ref={ref}>
      <div className="container-custom">
        <div className={`text-center mb-14 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="section-subtitle">{section.subtitle}</p>
          <h2 className="section-title">{section.title}</h2>
          <p className="text-gray-500 mt-4 max-w-xl mx-auto">{section.description}</p>
        </div>

        {loading ? (
          <p className="text-center text-gray-400">Loading services...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {services.map((service, i) => (
              <div
                key={service.id}
                className={`group p-8 rounded-sm border border-gray-100 bg-white card-hover
                  ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 100}ms`, transitionDuration: "700ms" }}
              >
                <div className="w-12 h-12 rounded-sm bg-navy flex items-center justify-center mb-6 group-hover:bg-gold transition-colors duration-300 overflow-hidden">
                  {service.icon ? (
                    <img
                      src={service.icon}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Home className="w-5 h-5 text-gold group-hover:text-navy transition-colors duration-300" />
                  )}
                </div>
                <h3 className="font-display text-xl font-semibold text-navy mb-3">{service.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
