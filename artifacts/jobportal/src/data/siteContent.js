import { categories } from "./categories.js";
import { generalFaqs } from "./faqs.js";
import { locations } from "./locations.js";
import { testimonials } from "./testimonials.js";

export const defaultSiteContent = {
  pageHeaders: {},
  navigation: {
    home: "Home",
    jobs: "Jobs & Internships",
    companies: "Companies",
    employers: "For Employers",
    about: "About",
    dashboard: "Dashboard",
    saved: "Saved Opportunities",
    login: "Log In",
    signup: "Join Free",
  },
  home: {
    hero: {
      eyebrow: "Jobs, internships & early-career roles across India",
      lead: "Find your next",
      accent: "opportunity",
      subline: "in one",
      closing: "grid",
      description: "Discover jobs, internships, graduate programs and campus opportunities. Check eligibility, see what is known, then apply directly through the employer.",
      popularSearches: "Software Engineer · Internship · Data Analyst · Remote · Freshers",
      primaryCta: "Explore Opportunities",
      secondaryCta: "For Employers",
      disclaimer: "Applications go directly to the employer's official page. LaunchGrid does not process applications.",
    },
    categories: {
      eyebrow: "Browse by category",
      title: "Explore roles by career area",
      description: "Find early-career opportunities across technology, business, design and more.",
    },
    steps: {
      eyebrow: "How it works",
      title: "Discover here. Apply with the employer.",
      description: "LaunchGrid is a discovery service. These are product steps, not user testimonials.",
    },
    companies: {
      eyebrow: "Companies & organizations",
      title: "Explore employers and teams",
      description: "Browse organizations represented in our opportunity listings.",
    },
    recruiter: {
      eyebrow: "For employers",
      title: "Bring your next opportunity into focus.",
      description: "Share an opening with students and early-career candidates. LaunchGrid discovery should send applicants to your official application page.",
      points: [
        "Publish roles with clear eligibility and requirements",
        "Link candidates directly to your official application page",
        "Keep source information and closing dates easy to find",
      ],
      primaryCta: "Post an Opportunity",
      secondaryCta: "Employer access",
    },
    featured: {
      eyebrow: "Explore what’s next",
      title: "Opportunity highlights",
      description: "Roles across jobs, internships and graduate programs.",
      buttonLabel: "View all opportunities",
    },
    stats: ["Opportunities listed", "Companies listed", "Internships", "Live application links"],
    newsletter: {
      eyebrow: "Weekly drop",
      title: "New opportunities, in one weekly update.",
      description: "Keep up with jobs, internships and early-career programs. Get new opportunities delivered to your inbox every week.",
      privacyNote: "We'll never share your email. Read our privacy policy.",
    },
  },
  about: {
    introEyebrow: "What LaunchGrid does",
    introTitle: "Opportunity discovery, not application processing.",
    introParagraphs: [
      "LaunchGrid brings jobs, internships and early-career openings into one searchable platform. Every listing shows what is known — eligibility, deadlines, compensation, source — and clearly marks what has not been provided.",
      "When you click Apply, you leave LaunchGrid and continue on the employer's original application page. LaunchGrid does not collect resumes, submit applications, or track hiring outcomes.",
    ],
    valuesEyebrow: "What we believe",
    valuesTitle: "Our values guide every decision.",
    values: [
      { icon: "Heart", title: "Find opportunities", body: "Search jobs, internships and early-career roles across India in one place." },
      { icon: "Shield", title: "Show what is known", body: "Eligibility, salary and deadlines are shown only when the source provides them. Missing information is clearly marked." },
      { icon: "Rocket", title: "Apply with the employer", body: "LaunchGrid is a discovery platform. Applications are submitted directly on the employer's official page." },
      { icon: "Target", title: "Source transparency", body: "Every listing shows its source and verification status so you can confirm details before applying." },
    ],
    stepsEyebrow: "How it works",
    stepsTitle: "From search to the employer's page.",
    steps: [
      { num: "01", title: "Discover", body: "Search jobs, internships and graduate programs by role, company, location and category." },
      { num: "02", title: "Review", body: "See the role overview, eligibility requirements and compensation — with clear gaps marked as Not specified." },
      { num: "03", title: "Verify", body: "Check the source URL and verification status. Confirm current details on the employer's official careers page." },
      { num: "04", title: "Apply", body: "Click Apply now to continue to the employer's original application page. LaunchGrid does not collect or track applications." },
    ],
    ctaTitle: "Ready to explore opportunities?",
    ctaDescription: "Browse real listings. Apply directly with the employer.",
  },
  employers: {
    steps: [
      { icon: "BriefcaseBusiness", title: "Add the opportunity", body: "Provide the role, location, type, eligibility and any compensation details you can confirm." },
      { icon: "ExternalLink", title: "Link to your official page", body: "Every submission needs a public employer application URL. LaunchGrid does not collect applications." },
      { icon: "ShieldQuestion", title: "Review before sharing", body: "Listings require admin review before publication." },
    ],
    notice: "Commercial terms, source verification and employer account review are managed by the platform team.",
  },
  legal: {
    terms: {
      intro: "Official LaunchGrid terms have not been supplied. This page is a placeholder and needs legal review before the service is published.",
      sections: [
        { title: "1. Acceptance of terms", body: "Official terms for LaunchGrid have not been provided. This draft must be reviewed and completed by the service operator before launch." },
        { title: "2. Eligibility", body: "You must be at least 13 years old to create an account. If you are under 18, you confirm that a parent or guardian has reviewed and consented to these terms." },
        { title: "3. Accounts & security", body: "Account responsibilities, security contact details and account recovery procedures have not been specified for this demo." },
        { title: "4. Opportunity listings", body: "Listings may not represent current vacancies. Check details with the employer's official source before acting." },
        { title: "5. Applications", body: "LaunchGrid does not accept or track applications. Application terms and decisions belong to the employer." },
        { title: "6. Intellectual property", body: "Ownership and permitted use terms for LaunchGrid content have not been specified. Complete this section before launch." },
        { title: "7. Content & conduct", body: "Be respectful in community spaces. Hate speech, harassment, or sharing personal information without consent is grounds for immediate suspension." },
        { title: "8. Employer-submitted listings", body: "Employer-submitted listings require a public source and application URL and may be reviewed before publication." },
        { title: "9. Limitation of liability", body: "No legal liability terms have been supplied. This placeholder is not a substitute for reviewed terms of service." },
        { title: "10. Termination", body: "We may suspend or terminate accounts that violate these terms. You may request account assistance through the contact page." },
        { title: "11. Governing law", body: "These terms are governed by the laws of India. Any disputes shall be resolved in the courts of Bangalore, Karnataka." },
        { title: "12. Contact", body: "A verified legal contact has not been provided. Add the service operator's contact before launch." },
      ],
    },
    privacy: {
      intro: "Privacy policy details for LaunchGrid have not been provided. This draft is a placeholder and must be completed before launch.",
      sections: [
        { title: "What we collect", body: "Confirm all data collected by the deployed app before publishing this policy." },
        { title: "How we use it", body: "Saved opportunities are available in the app. Document any other data use, analytics, marketing or sharing purpose." },
        { title: "Who we share with", body: "LaunchGrid does not submit or track job applications. Third-party processors and data sharing arrangements should be specified." },
        { title: "Your rights", body: "Privacy request procedures and contact details have not been provided. Add the service operator's verified process before launch." },
        { title: "Data retention", body: "Document retention periods for account, application, support and analytics data before publication." },
        { title: "Cookies", body: "We use essential browser storage for app functionality. See our Cookies page for details." },
        { title: "Children", body: "Age requirements and account-removal procedures should be specified by the service operator." },
        { title: "Updates", body: "Material changes to this policy should be communicated to users." },
        { title: "Contact us", body: "A privacy contact address has not been provided. Add a verified contact before publishing this page." },
      ],
    },
    cookies: {
      intro: "The complete production cookie inventory has not been provided. This demo stores saved opportunities in browser storage.",
      sections: [
        { title: "What is a cookie?", body: "Cookies and browser storage are different mechanisms for keeping information in your browser." },
        { title: "Managing cookies", body: "You can clear browser storage in your browser settings. A production cookie and storage inventory should be reviewed and documented before launch." },
        { title: "Questions?", body: "A privacy contact address has not been provided. Add a verified contact before launch." },
      ],
      inventory: [
        { name: "Saved opportunities", purpose: "Stores saved-list identifiers in the current browser.", duration: "Until browser data is cleared", type: "Browser storage" },
      ],
    },
  },
  footer: {
    description: "Find jobs, internships and early-career opportunities. Review the details, then apply directly with the employer.",
    location: "Koramangala, Bangalore, India",
    email: "hello@launchgrid.in",
    phone: "Phone support not available",
    newsletterTitle: "Get new opportunities in your inbox",
    newsletterDescription: "Get new job and internship alerts delivered to your inbox. Unsubscribe any time.",
    sections: [
      { title: "Explore", links: [{ label: "Jobs & Internships", href: "/jobs" }, { label: "Companies", href: "/companies" }, { label: "Saved Opportunities", href: "/wishlist" }, { label: "For Employers", href: "/employers" }] },
      { title: "For Employers", links: [{ label: "Post an Opportunity", href: "/post-opportunity" }, { label: "Employer Dashboard", href: "/dashboard" }, { label: "About LaunchGrid", href: "/about" }] },
      { title: "Company", links: [{ label: "About Us", href: "/about" }, { label: "Contact", href: "/contact" }, { label: "Help & FAQ", href: "/faq" }] },
      { title: "Legal", links: [{ label: "Terms of Service", href: "/terms" }, { label: "Privacy Policy", href: "/privacy" }, { label: "Cookies", href: "/cookies" }] },
    ],
  },
  categories,
  locations,
  faqs: generalFaqs,
  testimonials,
};

function mergeContent(base, override) {
  if (Array.isArray(base)) return Array.isArray(override) ? override : base;
  if (!base || typeof base !== "object") return override === undefined ? base : override;

  const updates = override && typeof override === "object" && !Array.isArray(override) ? override : {};
  const merged = { ...base };
  for (const [key, value] of Object.entries(updates)) {
    merged[key] = key in base ? mergeContent(base[key], value) : value;
  }
  return merged;
}

export function mergeSiteContent(override) {
  return mergeContent(defaultSiteContent, override);
}