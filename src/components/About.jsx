import { useInView } from "../hooks/useInView";
import { Award, Target, Eye } from "lucide-react";
import { useSite } from "../context/SiteContext";

export default function About() {
  const [ref, isInView] = useInView();
  const { settings } = useSite();
  const about = settings.about;
  const titleLines = about.title.split("\n");

  return (
    <section id="about" className="section-padding bg-gray-50/50" ref={ref}>
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className={`relative transition-all duration-700 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            <div className="relative">
              <img
                src={about.image}
                alt="Laxmi Estate team"
                className="rounded-sm w-full aspect-[4/5] object-cover"
                loading="lazy"
              />
              <div className="absolute -bottom-6 -right-6 w-48 h-48 border-4 border-gold rounded-sm -z-10 hidden md:block" />
              <div className="absolute -top-6 -left-6 bg-navy text-white p-6 rounded-sm shadow-xl">
                <p className="font-display text-3xl font-bold text-gold">{about.yearsExperience}+</p>
                <p className="text-xs uppercase tracking-wider mt-1">Years of Excellence</p>
              </div>
            </div>
          </div>

          <div className={`transition-all duration-700 delay-200 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <p className="section-subtitle">{about.subtitle}</p>
            <h2 className="section-title mb-6">
              {titleLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < titleLines.length - 1 && <br />}
                </span>
              ))}
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">{about.paragraph1}</p>
            <p className="text-gray-600 leading-relaxed mb-8">{about.paragraph2}</p>

            <div className="space-y-5">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-sm bg-gold/10 flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-semibold text-navy mb-1">Our Mission</h4>
                  <p className="text-gray-500 text-sm">{about.mission}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-sm bg-gold/10 flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-semibold text-navy mb-1">Our Vision</h4>
                  <p className="text-gray-500 text-sm">{about.vision}</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-sm bg-gold/10 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-semibold text-navy mb-1">Our Team</h4>
                  <p className="text-gray-500 text-sm">{about.team}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
