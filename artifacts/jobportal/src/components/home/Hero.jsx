import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/jobs/SearchBar.jsx";
import { ArrowRight, GraduationCap } from "lucide-react";

const companyLogos = [
  { name: "Cognizant", className: "top-[8%] left-[5%]", textColor: "text-blue-600" },
  { name: "TCS", className: "top-[5%] right-[8%]", textColor: "text-red-600" },
  { name: "Infosys", className: "top-[45%] right-[3%]", textColor: "text-blue-400" },
  { name: "IBM", className: "bottom-[22%] left-[10%]", textColor: "text-blue-700" },
  { name: "HCL", className: "bottom-[12%] right-[5%]", textColor: "text-blue-600" },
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
            {companyLogos.map((logo) => (
              <div
                key={logo.name}
                className={`absolute ${logo.className} flex flex-col items-center gap-1 z-20`}
              >
                <div className="bg-white rounded-lg shadow-md border border-gray-100 p-2.5 backdrop-blur-sm">
                  <div className={`text-sm font-bold ${logo.textColor}`}>
                    {logo.name === "Cognizant" && "◆"}
                    {logo.name === "TCS" && "TCS"}
                    {logo.name === "Infosys" && "∞"}
                    {logo.name === "IBM" && "IBM"}
                    {logo.name === "HCL" && "HCL"}
                  </div>
                </div>
                <p className="text-xs font-medium text-gray-700">{logo.name}</p>
              </div>
            ))}

            {/* center 3D ribbon graphic */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-72 h-72">
                <svg
                  className="w-full h-full drop-shadow-2xl"
                  viewBox="0 0 300 300"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* First ribbon loop - light gradient */}
                  <defs>
                    <linearGradient id="ribbonGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#d8b4fe', stopOpacity: 0.9 }} />
                      <stop offset="50%" style={{ stopColor: '#a78bfa', stopOpacity: 0.95 }} />
                      <stop offset="100%" style={{ stopColor: '#9333ea', stopOpacity: 0.9 }} />
                    </linearGradient>
                    <linearGradient id="ribbonGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#9333ea', stopOpacity: 0.85 }} />
                      <stop offset="50%" style={{ stopColor: '#a855f7', stopOpacity: 0.9 }} />
                      <stop offset="100%" style={{ stopColor: '#d8b4fe', stopOpacity: 0.8 }} />
                    </linearGradient>
                  </defs>

                  {/* Main ribbon shapes */}
                  <path
                    d="M 80 150 Q 100 100 150 120 Q 180 140 190 180 Q 170 200 130 190 Q 100 180 80 150 Z"
                    fill="url(#ribbonGrad1)"
                    stroke="#a855f7"
                    strokeWidth="1.5"
                    opacity="0.95"
                  />
                  <path
                    d="M 150 120 Q 200 100 220 150 Q 210 180 170 190 Q 180 140 150 120 Z"
                    fill="url(#ribbonGrad2)"
                    stroke="#9333ea"
                    strokeWidth="1.5"
                    opacity="0.9"
                  />

                  {/* Additional shading paths for 3D effect */}
                  <path
                    d="M 100 160 Q 130 140 160 150"
                    stroke="#c084fc"
                    strokeWidth="2"
                    fill="none"
                    opacity="0.7"
                    strokeLinecap="round"
                  />
                </svg>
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
