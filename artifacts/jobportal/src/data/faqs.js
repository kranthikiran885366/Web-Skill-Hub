export const generalFaqs = [
  {
    q: "Is Connect2Code free to use?",
    a: "Yes. Browsing courses, creating your learner profile and applying to free courses is 100% free. Some premium cohorts and bootcamps are paid — set by individual providers.",
  },
  {
    q: "Are the courses really by India's top companies?",
    a: "Every provider on Connect2Code is vetted. We feature in-house academies (e.g. Razorpay Learn, PhonePe Edu, Zoho Schools) alongside India's top edtech brands like Scaler, InterviewBit and Coding Ninjas.",
  },
  {
    q: "Will I get a certificate?",
    a: "Most paid courses include a verifiable certificate of completion. Each course detail page shows whether a certificate is included.",
  },
  {
    q: "Do you offer placement support?",
    a: "Many of our bootcamps include placement support, mock interviews and resume reviews. Look for the 'Career bootcamps' badge on the provider profile.",
  },
  {
    q: "What's the refund policy?",
    a: "Most providers offer a 7-day no-questions-asked refund. Please check the specific course's refund policy before enrolling.",
  },
  {
    q: "How do I become an instructor?",
    a: "Click 'Teach on Connect2Code' from the homepage, sign up as an instructor, and publish your first course. It's free to publish — we share revenue when learners enrol.",
  },
  {
    q: "Can I download videos to watch offline?",
    a: "Self-paced courses on Connect2Code include offline-friendly progress tracking. Live cohorts are streamed real-time but recordings are available for 12 months after the cohort ends.",
  },
  {
    q: "Is there a community for learners?",
    a: "Yes. Every cohort has a private learner community and a dedicated Q&A area where instructors respond within 24 hours.",
  },
];

export function courseFaqs(course) {
  return [
    {
      q: "What will I be able to build after this course?",
      a: `By the end of this ${course.workMode.toLowerCase()} ${course.type.toLowerCase()}, you'll have shipped a portfolio-grade project covering ${course.skills.slice(0, 3).join(", ")} and more.`,
    },
    {
      q: "How much time should I commit each week?",
      a: course.requirements.find((r) => /hour|week/i.test(r)) || "Plan for 5-8 hours per week including live sessions, labs and homework.",
    },
    {
      q: "Do I get a certificate?",
      a: `Yes. On completing all modules of "${course.title}", you'll receive a verifiable certificate from ${course.company}.`,
    },
    {
      q: "Is there mentorship support?",
      a: course.workMode === "Self-paced"
        ? "Self-paced learners get weekly group office hours and an active community Q&A with 24-hour response SLA."
        : "Live cohorts include weekly 1:1 mentor calls and synchronous classes with industry mentors.",
    },
    {
      q: "What's the refund policy?",
      a: "You're protected by a 7-day no-questions-asked refund. After day 7, refunds are case-by-case based on progress.",
    },
  ];
}
