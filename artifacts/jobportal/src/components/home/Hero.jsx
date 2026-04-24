import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/jobs/SearchBar.jsx";
import { ArrowRight, GraduationCap } from "lucide-react";

const companyLogos = [
  { name: "Cognizant", className: "top-[15%] left-0", color: "text-blue-600" },
  { name: "TCS", className: "top-[35%] right-[5%]", color: "text-red-600" },
  { name: "Infosys", className: "top-[55%] right-[12%]", color: "text-blue-400" },
  { name: "IBM", className: "bottom-[25%] left-[8%]", color: "text-blue-700" },
  { name: "HCL", className: "bottom-[15%] right-0", color: "text-blue-600" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-12 md:py-24">
      {/* decorative glow */}
      <div aria-hidden className="absolute -top-40 right-1/4 h-80 w-80 rounded-full bg-purple-400/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 md:px-8">
        {/* badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700">
          <GraduationCap className="h-3.5 w-3.5" />
          <span>900+ courses from India's best instructors</span>
        </div>

        <div className="grid md:grid-cols-2 gap-12 md:gap-8 items-center mt-8">
          {/* left content */}
          <div>
            <h1 className="font-bold tracking-tight text-4xl sm:text-5xl leading-tight">
              Learn the <span className="bg-purple-500 text-white rounded px-2 py-1 inline-block">skills</span> that power your <span className="bg-purple-500 text-white rounded px-2 py-1 inline-block">career</span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-gray-600 leading-relaxed">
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
                <Button size="lg" variant="outline" className="px-6 border-gray-300 text-gray-700">
                  Teach on Connect2Code
                </Button>
              </Link>
            </div>
          </div>

          {/* right side - logos and graphic */}
          <div className="relative h-96 md:h-[500px] hidden md:block">
            {/* purple gradient shape */}
            <div aria-hidden className="absolute inset-0 opacity-20">
              <div className="absolute top-1/4 right-1/4 w-48 h-48 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full blur-3xl" />
              <div className="absolute bottom-1/4 right-1/3 w-40 h-40 bg-gradient-to-br from-purple-300 to-pink-400 rounded-full blur-3xl" />
            </div>

            {/* company logos */}
            {companyLogos.map((logo) => (
              <div
                key={logo.name}
                className={`absolute ${logo.className} bg-white rounded-lg shadow-sm border border-gray-200 p-2`}
              >
                <div className="text-center text-xs font-semibold text-gray-700">{logo.name}</div>
              </div>
            ))}

            {/* center graphic - hollow/wireframe shape */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-64 h-64">
                {/* creating an infinity/ribbon-like shape with CSS */}
                <svg
                  className="w-full h-full text-purple-400 opacity-30"
                  viewBox="0 0 200 200"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M 60 100 Q 80 70 100 100 Q 120 70 140 100 Q 120 130 100 100 Q 80 130 60 100" />
                  <path d="M 140 100 Q 120 130 100 100" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
