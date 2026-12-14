import type { Tone } from "@/types";
import { pick } from "@/utils/format";

const GENERIC: Record<Tone, string[]> = {
  friendly: [
    "That sounds great! 😊",
    "Love that idea, let's do it.",
    "Thanks for letting me know — really appreciate it!",
    "Haha, yes exactly! 🙌",
    "I was just thinking the same thing.",
  ],
  formal: [
    "Understood. I'll follow up shortly.",
    "Thank you for the update. I'll review it today.",
    "Noted. Let's align on next steps tomorrow.",
    "That works for me. Please share any additional details.",
  ],
  witty: [
    "Plot twist: I agree 😄",
    "Say less. I'm already in.",
    "Bold move. I respect it.",
    "If that's wrong, I don't want to be right 😎",
    "Okay but can we make it 20% more fun?",
  ],
  techy: [
    "Makes sense. I'll push a patch and ping you.",
    "Ack. Adding it to the sprint board.",
    "LGTM 👍 Merging after CI is green.",
    "Good call — I'll check the logs and report back.",
    "Let me spin up a quick prototype to validate.",
  ],
};

const AMBIENT: Record<Tone, string[]> = {
  friendly: [
    "Hey! Just thinking of you — how's your day going?",
    "Did you see the latest update? So exciting! 🎉",
    "Free for a quick catch-up later?",
  ],
  formal: [
    "Good afternoon. Could you review the attached figures when convenient?",
    "A brief reminder about tomorrow's agenda.",
    "Please let me know your availability this week.",
  ],
  witty: [
    "Breaking news: coffee machine is fixed. Productivity may resume ☕",
    "I have a joke about deadlines, but I'll send it later.",
    "Quick poll: pizza or tacos for Friday?",
  ],
  techy: [
    "FYI: build pipeline just got 30% faster ⚡",
    "Opened a PR for the notification refactor. Take a look when you can.",
    "Anyone else seeing flaky tests on main?",
  ],
};

const KEYWORDS: { test: RegExp; replies: string[] }[] = [
  {
    test: /\b(hi|hello|hey|yo|morning|good morning)\b/i,
    replies: ["Hey! 👋 Great to hear from you.", "Hi there! How's it going?", "Hello! What's up?"],
  },
  {
    test: /\b(thanks|thank you|thx|cheers)\b/i,
    replies: ["Anytime! 🙌", "You're very welcome!", "No problem at all."],
  },
  {
    test: /\b(lunch|dinner|coffee|eat|food)\b/i,
    replies: ["I'm in! Where should we go? 🍜", "Coffee sounds perfect right now ☕", "Let's do it. Say 1pm?"],
  },
  {
    test: /\b(meeting|call|sync|schedule)\b/i,
    replies: [
      "I can do 3pm — does that work?",
      "Sure, send me an invite and I'll be there.",
      "Let's keep it to 20 minutes. Agenda to follow.",
    ],
  },
  {
    test: /\b(launch|release|ship|deploy)\b/i,
    replies: ["We're on track 🚀", "All checks are green on my side.", "Final QA is in progress, looking good."],
  },
  { test: /\b(sorry|apolog)/i, replies: ["No worries at all!", "Totally fine, don't sweat it."] },
  {
    test: /\b(love|great|awesome|amazing|nice)\b/i,
    replies: ["Right?! So good ✨", "Glad you like it! 😊", "That means a lot, thank you!"],
  },
  { test: /\b(lol|haha|funny)\b/i, replies: ["😂😂", "Haha I can't stop laughing", "Classic."] },
];

const QUESTION = [
  "Good question — let me think and get back to you in a moment.",
  "Honestly? Yes, I think so.",
  "I'd say go for it. Want me to help?",
  "Not sure yet, what's your take?",
];
const IMAGE = ["Wow, that looks fantastic! 📸", "Love the colors in this one 😍", "Great shot! Mind sharing more?"];
const FILE = [
  "Got the file, thanks! I'll take a look.",
  "Received 👍 I'll review it today.",
  "Perfect, opening it now.",
];

export function generateReply(tone: Tone, text: string, hasImage: boolean, hasFile: boolean): string {
  if (hasImage && !text) return pick(IMAGE);
  if (hasFile && !text) return pick(FILE);
  const kw = KEYWORDS.find((k) => k.test.test(text));
  if (kw) return pick(kw.replies);
  if (text.trim().endsWith("?")) return pick(QUESTION);
  return pick(GENERIC[tone]);
}

export const generateAmbient = (tone: Tone) => pick(AMBIENT[tone]);
