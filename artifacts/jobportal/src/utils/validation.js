import { z } from "zod";

// Strong, friendly validation messages so users always know exactly what to fix.
export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .max(120, "Email is too long")
  .email("Enter a valid email like name@example.com");

export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .max(60, "Name can be at most 60 characters")
  .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Name can only contain letters, spaces, apostrophes and hyphens");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(64, "Password can be at most 64 characters")
  .regex(/[A-Z]/, "Add at least one uppercase letter")
  .regex(/[a-z]/, "Add at least one lowercase letter")
  .regex(/[0-9]/, "Add at least one number");

export const phoneSchema = z
  .string()
  .min(10, "Phone must be at least 10 digits")
  .max(15, "Phone can be at most 15 digits")
  .regex(/^[+]?[\d\s-]+$/, "Use only digits, spaces, hyphens or a leading +");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: z.enum(["seeker", "recruiter"], { message: "Pick a role" }),
    agree: z.boolean().refine((value) => value, {
      message: "You must accept the terms to continue",
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: nameSchema,
  headline: z.string().max(120, "Headline can be at most 120 characters").optional().or(z.literal("")),
  location: z.string().max(80, "Location can be at most 80 characters").optional().or(z.literal("")),
  skills: z.string().max(400, "Topics list is too long").optional().or(z.literal("")),
  summary: z.string().max(800, "About section can be at most 800 characters").optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  subject: z.string().min(4, "Subject must be at least 4 characters").max(120, "Subject is too long"),
  message: z.string().min(20, "Tell us a bit more — at least 20 characters").max(2000, "Message is too long"),
});

export const newsletterSchema = z.object({
  email: emailSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

const externalUrlSchema = z
  .string()
  .min(1, "An official application URL is required")
  .url("Enter a valid URL")
  .refine((value) => {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      const privateIp = /^(10\.|127\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(host);
      return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password &&
        host !== "localhost" && !host.endsWith(".localhost") && !privateIp && host !== "::1";
    } catch {
      return false;
    }
  }, "Use a public employer URL without credentials");

export const opportunitySchema = z
  .object({
    title: z.string().min(8, "Title must be at least 8 characters").max(120, "Title is too long"),
    company: z.string().min(2, "Company name is required").max(80, "Company name is too long"),
    companyId: z.string().optional().or(z.literal("")),
    location: z.string().min(1, "Pick a location"),
    workMode: z.enum(["On-site", "Remote", "Hybrid"], { message: "Pick a work mode" }),
    type: z.enum(["Full-time", "Internship", "Graduate Program", "Research Internship", "Apprenticeship", "Hackathon"], { message: "Pick an opportunity type" }),
    level: z.enum(["Freshers", "Students", "0–2 years", "Not specified"], { message: "Pick an experience group" }),
    category: z.string().min(1, "Pick a category"),
    durationMin: z.coerce.number().int("Use a whole number").min(0, "Experience cannot be negative").max(50, "Maximum is 50 years"),
    durationMax: z.coerce.number().int("Use a whole number").min(0, "Experience cannot be negative").max(50, "Maximum is 50 years"),
    graduationYears: z.string().max(80, "Graduation years are too long").optional().or(z.literal("")),
    degreeBranch: z.string().max(200, "Degree and branch details are too long").optional().or(z.literal("")),
    cgpaBacklogs: z.string().max(200, "CGPA and backlog details are too long").optional().or(z.literal("")),
    priceMin: z.coerce.number().min(0, "Salary cannot be negative").max(100000000, "Salary exceeds the supported range"),
    priceMax: z.coerce.number().min(0, "Salary cannot be negative").max(100000000, "Salary exceeds the supported range"),
    skills: z
      .string()
      .min(2, "Add at least one skill or qualification")
      .refine((s) => s.split(",").map((x) => x.trim()).filter(Boolean).length >= 1, "Add at least one skill or qualification"),
    description: z.string().min(40, "Description must be at least 40 characters").max(2000, "Description is too long"),
    requirements: z
      .string()
      .min(10, "Add eligibility information or state that it is not specified")
      .refine((s) => s.split("\n").map((x) => x.trim()).filter(Boolean).length >= 1, "Add at least one eligibility detail"),
    applicationUrl: externalUrlSchema,
    sourceUrl: z.string().max(2000, "URL is too long").refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password &&
          url.hostname !== "localhost" && !url.hostname.endsWith(".localhost");
      } catch {
        return false;
      }
    }, "Enter a public source URL"),
    deadline: z.string().optional().or(z.literal("")),
  })
  .refine((d) => d.durationMax >= d.durationMin, {
    message: "Maximum experience must be greater than or equal to minimum experience",
    path: ["durationMax"],
  })
  .refine((d) => d.priceMax >= d.priceMin, {
    message: "Maximum salary must be greater than or equal to minimum salary",
    path: ["priceMax"],
  });

export const reviewSchema = z.object({
  rating: z.coerce.number().min(1, "Rate at least 1 star").max(5, "Maximum is 5 stars"),
  title: z.string().min(4, "Title must be at least 4 characters").max(80, "Title is too long"),
  body: z.string().min(20, "Tell us a bit more — at least 20 characters").max(800, "Review is too long"),
});

export const checkoutSchema = z.object({
  fullName: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  address: z.string().min(8, "Address must be at least 8 characters").max(200, "Address is too long"),
  city: z.string().min(2, "City is required").max(60, "City is too long"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a 6-digit Indian PIN code"),
  cardNumber: z.string().regex(/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/, "Enter a 16-digit card number"),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY format"),
  cvv: z.string().regex(/^\d{3,4}$/, "CVV must be 3 or 4 digits"),
  nameOnCard: nameSchema,
});

// Helper to compute password strength (0-4) for live UI feedback.
export function passwordStrength(value) {
  let score = 0;
  if (!value) return 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value)) score += 1;
  if (/[a-z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) && value.length >= 12) score += 1;
  return Math.min(score, 4);
}
