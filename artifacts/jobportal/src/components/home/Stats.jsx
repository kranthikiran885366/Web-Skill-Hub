import { BookOpen, Users, TrendingUp, Star } from "lucide-react";

const stats = [
  { Icon: BookOpen, value: "900+", label: "Courses" },
  { Icon: Users, value: "500+", label: "Instructors" },
  { Icon: TrendingUp, value: "50K+", label: "Learners" },
  { Icon: Star, value: "4.8/5", label: "Average Rating" },
];

export default function Stats() {
  return (
    <section className="py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col items-center text-center">
            <div className="mb-3 p-2 bg-purple-100 rounded-lg text-purple-600">
              <s.Icon className="h-6 w-6" />
            </div>
            <p className="text-2xl md:text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="mt-1 text-sm text-gray-600">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
