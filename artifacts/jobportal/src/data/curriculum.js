// Generate a sensible curriculum from a course's skills + duration.
// Each module groups related lessons and shows estimated hours.
export function buildCurriculum(course) {
  const weeks = Math.max(course.experience?.max || 8, 4);
  const skills = course.skills || [];
  const modules = [];

  // Module 1: Foundations
  modules.push({
    id: "m1",
    title: "Foundations & Setup",
    summary: "Get your local environment ready and orient around how the course works.",
    hours: 4,
    lessons: [
      { id: "l1-1", title: "Welcome & how this course works", duration: "8 min" },
      { id: "l1-2", title: "Setting up your dev environment", duration: "22 min" },
      { id: "l1-3", title: "Joining the community & support", duration: "6 min" },
      { id: "l1-4", title: "Project preview: what you'll ship", duration: "14 min" },
    ],
  });

  // Per-skill modules
  skills.slice(0, Math.min(skills.length, Math.max(weeks - 2, 2))).forEach((skill, i) => {
    modules.push({
      id: `m${i + 2}`,
      title: `Deep dive: ${skill}`,
      summary: `Master the core concepts of ${skill} through guided labs.`,
      hours: 6 + i,
      lessons: [
        { id: `l${i + 2}-1`, title: `${skill} — concepts that matter`, duration: "32 min" },
        { id: `l${i + 2}-2`, title: `Hands-on lab: building with ${skill}`, duration: "1 hr 10 min" },
        { id: `l${i + 2}-3`, title: `Patterns and pitfalls in ${skill}`, duration: "26 min" },
        { id: `l${i + 2}-4`, title: `Mini-project: shipping a ${skill} feature`, duration: "1 hr 30 min" },
      ],
    });
  });

  // Capstone
  modules.push({
    id: "mF",
    title: "Capstone & next steps",
    summary: "Bring it all together. Ship the capstone, get reviewed, plan your next 30 days.",
    hours: 8,
    lessons: [
      { id: "lF-1", title: "Capstone kickoff & rubric", duration: "18 min" },
      { id: "lF-2", title: "Build week — guided lab", duration: "2 hr" },
      { id: "lF-3", title: "Code review & feedback round", duration: "1 hr" },
      { id: "lF-4", title: "Career conversation & next 30 days", duration: "30 min" },
    ],
  });

  return modules;
}

export function whatYoullLearn(course) {
  const skills = course.skills || [];
  const base = [
    `Build with ${skills.slice(0, 3).join(", ") || "modern tools"} from day one`,
    `Ship a portfolio-ready ${course.type.toLowerCase()} project in ${course.experience?.max || 8} weeks`,
    `Get personalised feedback on every submission`,
    `Join an active community of motivated learners`,
  ];
  if (course.level === "Advanced") base.push("Tackle FAANG-style mock interviews & real architecture problems");
  if (course.workMode === "Live") base.push("Weekly 1:1 sessions with practising industry mentors");
  if (course.type === "Bootcamp") base.push("Career placement support, mock interviews, and resume review");
  return base.slice(0, 6);
}
