/**
 * All user-facing strings live here (i18n-ready). Original wording only:
 * no copied text from Dime, no product names, no advice language.
 */
export const copy = {
  appName: "Money Health Score",
  conceptBadge: "Unofficial concept for Dime by Aditya Kumbhar",
  disclaimer:
    "This is educational content, not financial advice. Please consult a SEBI-registered adviser for personal recommendations.",
  landing: {
    eyebrow: "Free money check-up · 2 minutes",
    headline: "Your money has a pulse.",
    headlineAccent: "Check it in 2 minutes.",
    sub: "A few quick taps about savings, debt and insurance. Get a score out of 100 and the three steps that matter most for you, in plain English.",
    cta: "Check my money score",
    ctaNote: ["No sign-up", "No bank details", "Income as a range"],
    hooks: {
      title: "Can you answer these without guessing?",
      items: [
        "If your income stopped today, how many months would your savings last?",
        "How much of your salary quietly disappears into EMIs?",
        "If you switched jobs tomorrow, would you still have health cover?",
      ],
      outro:
        "Most of us can't, and that's normal. The check-up asks these and a few more, then tells you where to start.",
    },
    pillars: {
      title: "One score. Three pillars.",
      sub: "Checked in order, because a strong base comes before growth.",
      items: [
        {
          id: "safety",
          name: "Safety",
          question: "Can you absorb a shock?",
          body: "Emergency fund, health cover, and protection for anyone who depends on you.",
        },
        {
          id: "stability",
          name: "Stability",
          question: "Is debt under control?",
          body: "EMIs, credit card habits and costly loans.",
        },
        {
          id: "freedom",
          name: "Freedom",
          question: "Is your money growing?",
          body: "How much you save, how you invest, and whether you have a goal.",
        },
      ],
    },
    steps: {
      title: "How it works",
      items: [
        { title: "Tap through quick questions", body: "One per screen. No typing, no exact amounts." },
        { title: "See your score and why", body: "A score out of 100, your band, and how each pillar did." },
        { title: "Get your 3 next steps", body: "Small, specific actions in the right order. Safety first." },
      ],
    },
    straightTalk: {
      title: "Straight talk",
      isTitle: "What this is",
      is: [
        "Free, and your score shows without signing up",
        "Rule-based: the same answers always give the same score",
        "Education to help you see where you stand",
      ],
      isntTitle: "What this isn't",
      isnt: [
        "A sales pitch for any product",
        "A request for your bank or card details",
        "Financial advice. For that, talk to a SEBI-registered adviser",
      ],
    },
    faq: {
      title: "Questions people ask",
      items: [
        {
          q: "Do I have to sign up?",
          a: "No. Your score shows right away. Sharing your contact details afterwards is optional, and only happens if you tick the consent box.",
        },
        {
          q: "Will you ask for my exact salary?",
          a: "No. You pick a range, like ₹50k–1L. The optional emergency fund calculator runs on your phone, and nothing you type there is sent anywhere.",
        },
        {
          q: "How is the score worked out?",
          a: "Fixed, transparent rules. Safety is worth 40 points, Stability 30 and Freedom 30. No AI decides your score.",
        },
        {
          q: "Is this financial advice?",
          a: "No. It's educational, to help you see where you stand. For personal recommendations, please consult a SEBI-registered adviser.",
        },
      ],
    },
    final: {
      title: "Two minutes now beats years of guessing.",
      sub: "Find out where you stand, and what to do first.",
    },
    sticky: "Check my money score",
  },
  quiz: {
    back: "Back",
    stepOf: (n: number, total: number) => `Question ${n} of ${total}`,
    submitting: "Working out your score…",
    error: "Something went wrong. Please try again.",
  },
  result: {
    title: "Your Money Health Score",
    pillarsHeading: "How the three pillars look",
    actionsHeading: "Your 3 next steps",
    readGuide: "Read the guide",
    guidePlaceholder: "Guide link coming soon",
    calcHeading: "Emergency fund check",
    calcIntro:
      "Optional. These numbers stay on your device and are never sent or saved.",
    leadHeading: "Want help sticking to this?",
    leadIntro: "Leave your details and pick what you'd like to hear about.",
    consent:
      "I agree to be contacted about my chosen topic and to my details being stored for this purpose. I can ask for deletion at any time.",
    thanksHeading: "Thanks, you're on the list",
    thanksBody: "Pick your next step:",
    shareCta: "Share my score",
  },
  footer: {
    privacy: "Privacy",
  },
  privacy: {
    deletionEmail: "TODO-add-contact-email@example.com",
  },
} as const;
