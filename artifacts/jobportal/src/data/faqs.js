export const generalFaqs = [
  {
    q: "Are LaunchGrid listings verified?",
    a: "No. The listings in this demo are illustrative samples, not confirmed live vacancies. Check the employer's official source before acting.",
  },
  {
    q: "How do I apply?",
    a: "When an official employer application URL is available, use it to continue on the employer's original page. This demo currently has no application links configured.",
  },
  {
    q: "Does LaunchGrid submit or track applications?",
    a: "No. LaunchGrid is for opportunity discovery only. Applications are handled on the employer's own page, and there is no application tracker.",
  },
  {
    q: "Why are some details marked not specified?",
    a: "Eligibility, compensation, dates and company details are only shown when supplied. Missing information is left unspecified rather than guessed.",
  },
  {
    q: "Can I save an opportunity?",
    a: "Yes. Signed-in users can save a listing to review later. This demo does not record whether you applied.",
  },
  {
    q: "Can an employer post a listing?",
    a: "The employer form is a local demo. Entries stay in the current browser and are not published to a shared catalog.",
  },
  {
    q: "Does this demo email updates or contact messages?",
    a: "Newsletter subscribers receive an email when new opportunities are published and can unsubscribe from any alert. Contact form messages are saved for administrator review.",
  },
  {
    q: "What are the commercial terms?",
    a: "Pricing and employer service terms have not been provided or configured.",
  },
];

export function opportunityFaqs(opportunity) {
  return [
    {
      q: "Is this opportunity confirmed to be open?",
      a: `No. "${opportunity.title}" is an illustrative sample and has not been independently verified. Check the employer's official careers page.`,
    },
    {
      q: "Where do I find the eligibility requirements?",
      a: "Review the employer's original listing. Any detail not supplied here is marked not specified.",
    },
    {
      q: "Does LaunchGrid receive my application?",
      a: "No. LaunchGrid does not accept, submit or track applications. Apply on the employer's original page when a link is available.",
    },
  ];
}

// Retain the previous named export for any un-routed legacy component imports.
export const courseFaqs = opportunityFaqs;