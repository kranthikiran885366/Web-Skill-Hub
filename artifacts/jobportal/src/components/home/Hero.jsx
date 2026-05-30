import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/jobs/SearchBar.jsx";
import { ArrowRight, GraduationCap } from "lucide-react";

const companyLogos = [
  { name: "Cognizant", className: "top-[6%] left-[2%]", textColor: "text-blue-600", size: "large" },
  { name: "TCS", className: "top-[3%] right-[6%]", textColor: "text-red-600", size: "large" },
  { name: "Infosys", className: "top-[48%] right-[2%]", textColor: "text-blue-400", size: "medium" },
  { name: "IBM", className: "bottom-[20%] left-[12%]", textColor: "text-blue-700", size: "medium" },
  { name: "HCL", className: "bottom-[10%] right-[4%]", textColor: "text-blue-600", size: "medium" },
];

const decorativeDots = [
  { className: "top-[20%] left-[8%]", size: "w-2 h-2" },
  { className: "top-[35%] left-[3%]", size: "w-1.5 h-1.5" },
  { className: "top-[62%] right-[15%]", size: "w-1 h-1" },
  { className: "bottom-[35%] right-[8%]", size: "w-1.5 h-1.5" },
  { className: "bottom-[20%] left-[22%]", size: "w-1 h-1" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-8 md:py-20" style={{ background: 'linear-gradient(135deg, #f3e8ff 0%, #faf5ff 50%, #f3e8ff 100%)' }}>
      {/* decorative glow elements */}
      <div aria-hidden className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-300/20 blur-3xl" />
      <div aria-hidden className="absolute -top-40 right-1/3 h-96 w-96 rounded-full bg-pink-300/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        {/* badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-purple-700 backdrop-blur-sm">
          <GraduationCap className="h-3.5 w-3.5" />
          <span>900+ courses from India's best instructors</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center mt-8 md:mt-12">
          {/* left content */}
          <div className="relative z-10">
            <h1 className="font-bold tracking-tight text-4xl sm:text-5xl leading-tight">
              Learn the <span className="bg-purple-600 text-white rounded px-3 py-1 inline-block">skills</span> that power your <span className="bg-purple-600 text-white rounded px-3 py-1 inline-block">career</span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-gray-700 leading-relaxed">
              The fastest way to discover live cohorts and self-paced courses from India's top engineering teams. Built for working professionals, students and career switchers.
            </p>

            <div className="mt-8">
              <SearchBar />
            </div>

            <div className="mt-6 flex items-center gap-3 flex-wrap">
              <Link href="/courses">
                <Button size="lg" className="bg-purple-600 text-white hover:bg-purple-700 px-6">
                  Explore Courses <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/create-course">
                <Button size="lg" variant="outline" className="px-6 border-gray-300 text-gray-700 hover:bg-gray-50">
                  Teach on Connect2Code
                </Button>
              </Link>
            </div>
          </div>

          {/* right side - logos and graphic */}
          <div className="relative h-[480px] md:h-[520px] hidden md:block">
            {/* decorative dots */}
            {decorativeDots.map((dot, idx) => (
              <div
                key={idx}
                aria-hidden
                className={`absolute ${dot.className} ${dot.size} rounded-full bg-purple-400 opacity-60`}
              />
            ))}

            {/* company logos with better styling */}
            {companyLogos.map((logo) => {
              const isLarge = logo.size === "large";
              return (
                <div
                  key={logo.name}
                  className={`absolute ${logo.className} flex flex-col items-center gap-1.5 z-20`}
                >
                  <div className={`bg-white rounded-lg shadow-md border border-gray-100 backdrop-blur-sm transition-all hover:shadow-lg ${
                    isLarge ? "p-3.5" : "p-2.5"
                  }`}>
                    <div className={`font-bold text-center ${logo.textColor} ${
                      isLarge ? "text-base" : "text-sm"
                    }`}>
                      {logo.name === "Cognizant" && (
                        <div className="flex items-center justify-center">
                          <svg className="w-6 h-6" viewBox="0 0 100 100" fill="currentColor">
                            <circle cx="30" cy="30" r="15" />
                            <circle cx="70" cy="30" r="15" />
                            <circle cx="50" cy="65" r="15" />
                          </svg>
                        </div>
                      )}
                      {logo.name === "TCS" && "TCS"}
                      {logo.name === "Infosys" && "∞"}
                      {logo.name === "IBM" && "IBM"}
                      {logo.name === "HCL" && "HCL"}
                    </div>
                  </div>
                  <p className={`font-medium text-gray-700 whitespace-nowrap ${
                    isLarge ? "text-sm" : "text-xs"
                  }`}>{logo.name}</p>
                </div>
              );
            })}

            {/* center 3D ribbon graphic */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-80 h-80 flex items-center justify-center">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2F42ec4a81ea5249e581ce511950503427%2F1fbc54e37fd74805a583b0a5a31a885e?format=webp&width=600&height=600"
                  alt="Connect2Code 3D Ribbon"
                  className="w-full h-full object-contain mix-blend-multiply drop-shadow-2xl"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
    </section>
  );
}
