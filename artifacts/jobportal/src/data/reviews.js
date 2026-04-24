// Seed reviews keyed by course id. Each course has 2-4 representative reviews.
const r = (userName, rating, title, body, daysAgo = 14) => ({
  id: `seed_${userName.replace(/\s+/g, "_")}_${rating}`,
  userName,
  rating,
  title,
  body,
  createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
});

export const seedReviews = {
  c1: [
    r("Aman Verma", 5, "Best 16 weeks of my career", "The mentor reviews on every project pushed me harder than I would have on my own. Got placed in a Series A startup right after.", 8),
    r("Priya Singh", 5, "Worth every rupee", "Live cohort energy is unmatched. The capstone alone was a stronger interview asset than my entire college portfolio.", 22),
    r("Rohan K.", 4, "Demanding but fair", "Be ready to commit 10+ hrs/week. The community is fantastic.", 35),
  ],
  c2: [
    r("Sneha Iyer", 5, "Cracked Amazon SDE-2", "The 350+ problems, sorted by pattern, cleared up so much fog. Mock contests are unmatched.", 12),
    r("Karthik R.", 5, "Best DSA prep on the internet", "Cleared three top product interviews after 3 months on InterviewBit.", 24),
  ],
  c3: [
    r("Meera D.", 5, "Live critiques are gold", "I shipped three end-to-end flows and the critique sessions made every iteration sharper.", 6),
    r("Arjun P.", 4, "Great for early designers", "Wish there were more Indian product case studies, but excellent pace overall.", 30),
  ],
  c4: [
    r("Aisha B.", 5, "From regression to PyTorch in weeks", "Loved how every concept came with a hands-on lab. The course slack is super active.", 10),
    r("Vivek M.", 4, "Solid bootcamp, intense pace", "Be ready to put in the hours — but you'll come out shipping real models.", 28),
  ],
  c5: [
    r("Tanvi R.", 5, "Switched into product in 8 weeks", "The capstone case study became my interview portfolio. 100% recommend.", 14),
  ],
  c6: [
    r("Nikhil J.", 5, "Production-grade DevOps", "The K8s + Terraform combo lab was unreal. My team finally has a real CI/CD pipeline.", 18),
  ],
  c7: [
    r("Anita G.", 4, "Perfect first step into front-end", "Built five mini apps and finally feel confident with React. Coding Ninjas reviews are quick.", 9),
  ],
  c14: [
    r("Sara P.", 5, "Best free Python out there", "My school doesn't teach Python — finished this in 2 weekends and instantly built my first project.", 4),
    r("Dev S.", 5, "Cannot believe this is free", "Quality on par with paid courses. Loved the practice problems.", 20),
  ],
  c15: [
    r("Riya K.", 5, "PyTorch finally clicked", "The capstone — training and shipping a vision model — was career-changing.", 16),
  ],
};
