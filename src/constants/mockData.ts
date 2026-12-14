import { svgArt, textFileData } from "@/lib/mockArt";
import { ME_ID, STORAGE_KEYS } from "@/constants";
import { readLocal, removeLocal, writeLocal } from "@/lib/storage";
import type { Attachment, Contact, Conversation, Message, PresenceStatus, Tone } from "@/types";

const MIN = 60_000;

/**
 * The demo conversations are expressed as "N minutes ago". Pinning the reference
 * timestamp on first run keeps the seed stable when the stores re-initialise
 * (e.g. a data reset, a new conversation triggering `buildSeed` again), so the
 * list doesn't show a freshly re-timed history after every reload.
 */
function seedNow(): number {
  const stored = Number(readLocal(STORAGE_KEYS.seedStamp));
  if (Number.isFinite(stored) && stored > 0) return stored;
  const now = Date.now();
  writeLocal(STORAGE_KEYS.seedStamp, String(now));
  return now;
}

/** Forgets the pinned seed timestamp so the next seed is generated relative to now. */
export function resetSeedStamp() {
  removeLocal(STORAGE_KEYS.seedStamp);
}

const contact = (
  id: string,
  name: string,
  role: string,
  status: PresenceStatus,
  tone: Tone,
  hue: number,
  location: string,
  bio: string,
  lastSeenMin: number,
): Contact => ({
  id,
  name,
  role,
  status,
  tone,
  hue,
  location,
  bio,
  email: `${name.split(" ")[0].toLowerCase()}@${["lumora", "northwind", "studio-mx"][hue % 3]}.com`,
  phone: `+1 (555) 01${String(hue).padStart(2, "0").slice(-2)}-${1000 + hue * 7}`,
  lastSeen: Date.now() - lastSeenMin * MIN,
});

export function buildContacts(): Contact[] {
  return [
    contact(
      "c1",
      "Sofia Marchetti",
      "Product Designer",
      "online",
      "friendly",
      330,
      "Milan, Italy",
      "Pixels, espresso, and tidy design systems.",
      0,
    ),
    contact(
      "c2",
      "Daniel Okafor",
      "Engineering Lead",
      "online",
      "techy",
      210,
      "Lagos, Nigeria",
      "Shipping fast, breaking nothing (mostly).",
      0,
    ),
    contact(
      "c3",
      "Priya Raman",
      "Data Scientist",
      "away",
      "formal",
      285,
      "Bengaluru, India",
      "Turning noisy data into decisions.",
      12,
    ),
    contact(
      "c4",
      "Liam Chen",
      "iOS Developer",
      "offline",
      "techy",
      190,
      "Vancouver, Canada",
      "SwiftUI enthusiast. Climbing on weekends.",
      340,
    ),
    contact(
      "c5",
      "Emma Johansson",
      "Marketing Director",
      "online",
      "witty",
      25,
      "Stockholm, Sweden",
      "Storyteller. Coffee is my love language.",
      0,
    ),
    contact(
      "c6",
      "Marcus Reed",
      "Photographer",
      "busy",
      "witty",
      160,
      "Lisbon, Portugal",
      "Chasing golden hour across the globe.",
      3,
    ),
    contact(
      "c7",
      "Aisha Khan",
      "Customer Success",
      "online",
      "friendly",
      262,
      "Dubai, UAE",
      "Happy customers, happy life.",
      0,
    ),
    contact(
      "c8",
      "Noah Williams",
      "Founder, Northwind",
      "offline",
      "formal",
      235,
      "New York, USA",
      "Building the future of logistics.",
      1260,
    ),
    contact(
      "c9",
      "Chloe Dubois",
      "Brand Strategist",
      "away",
      "friendly",
      10,
      "Paris, France",
      "Brands with a soul.",
      25,
    ),
    contact(
      "c10",
      "Mateo Garcia",
      "Backend Engineer",
      "online",
      "techy",
      150,
      "Mexico City, Mexico",
      "Postgres, Rust and tacos.",
      0,
    ),
    contact(
      "c11",
      "Hannah Schmidt",
      "People Partner",
      "offline",
      "formal",
      300,
      "Berlin, Germany",
      "Culture is a team sport.",
      780,
    ),
    contact(
      "c12",
      "Oliver Brooks",
      "Sales Executive",
      "online",
      "witty",
      45,
      "London, UK",
      "Closing deals and puns.",
      0,
    ),
  ];
}

type Raw = [sender: string, text: string, minsAgo: number, extra?: Partial<Message>];

const img = (seed: string, name: string): Attachment => ({
  id: `att_${seed}`,
  kind: "image",
  name,
  size: 180_000 + ((seed.length * 13_337) % 400_000),
  mime: "image/svg+xml",
  dataUrl: svgArt(seed),
});

const file = (id: string, name: string, size: number, mime: string, body: string): Attachment => ({
  id: `att_${id}`,
  kind: "file",
  name,
  size,
  mime,
  dataUrl: textFileData(body),
});

function toMessages(convId: string, raws: Raw[], now: number): Message[] {
  return raws.map(([sender, text, mins, extra], i): Message => ({
    id: `${convId}_m${i + 1}`,
    conversationId: convId,
    senderId: sender,
    text,
    createdAt: now - mins * MIN,
    reactions: {},
    pinned: false,
    status: "read",
    attachments: [],
    ...extra,
  }));
}

export interface SeedData {
  contacts: Contact[];
  conversations: Conversation[];
  messages: Record<string, Message[]>;
}

export function buildSeed(): SeedData {
  const now = seedNow();
  const contacts = buildContacts();
  const messages: Record<string, Message[]> = {};
  const conversations: Conversation[] = [];

  const direct = (id: string, contactId: string, raws: Raw[], opts: Partial<Conversation> = {}) => {
    const c = contacts.find((x) => x.id === contactId)!;
    const msgs = toMessages(id, raws, now);
    messages[id] = msgs;
    conversations.push({
      id,
      type: "direct",
      contactId,
      hue: c.hue,
      participantIds: [ME_ID, contactId],
      adminIds: [],
      pinned: false,
      archived: false,
      muted: false,
      unreadCount: 0,
      createdAt: now - 40 * 24 * 60 * MIN,
      lastActivity: msgs[msgs.length - 1].createdAt,
      ...opts,
    });
  };

  const group = (
    id: string,
    name: string,
    hue: number,
    memberIds: string[],
    description: string,
    raws: Raw[],
    opts: Partial<Conversation> = {},
  ) => {
    const msgs = toMessages(id, raws, now);
    messages[id] = msgs;
    conversations.push({
      id,
      type: "group",
      name,
      hue,
      description,
      participantIds: [ME_ID, ...memberIds],
      adminIds: [ME_ID],
      pinned: false,
      archived: false,
      muted: false,
      unreadCount: 0,
      createdAt: now - 60 * 24 * 60 * MIN,
      lastActivity: msgs[msgs.length - 1].createdAt,
      ...opts,
    });
  };

  // ── Direct conversations ───────────────────────────────────────────────
  direct(
    "d1",
    "c1",
    [
      ["c1", "Morning! I finally finished the new onboarding flow ✨", 190],
      [ME_ID, "Amazing, can't wait to see it. Did you keep the gradient header?", 184],
      ["c1", "Yes, plus a subtle motion on the progress steps. Sharing the exploration shots now.", 181],
      [
        "c1",
        "",
        180,
        { attachments: [img("onboarding-a", "onboarding-step-1.png"), img("onboarding-b", "onboarding-step-2.png")] },
      ],
      [ME_ID, "These look fantastic. The spacing rhythm is so clean 👏", 170, { reactions: { "❤️": ["c1"] } }],
      ["c1", "Thank you!! Could you review the copy tonight? I'd love your thoughts on the tone.", 22],
      ["c1", "Also — coffee tomorrow at 10? ☕", 21],
    ],
    { pinned: true, unreadCount: 2 },
  );
  messages.d1[4].replyToId = "d1_m4";

  direct(
    "d2",
    "c2",
    [
      ["c2", "Heads up: the staging deploy is green ✅", 1500],
      [ME_ID, "Great. Any regression on the checkout flow?", 1490],
      ["c2", "None. I added e2e coverage for the coupon edge cases too.", 1480],
      [
        "c2",
        "",
        1475,
        {
          attachments: [
            file(
              "release",
              "release-notes-v2.4.md",
              4_200,
              "text/markdown",
              "# Release notes v2.4\n\n- Faster checkout\n- Improved coupon handling\n- Accessibility fixes\n",
            ),
          ],
        },
      ],
      [ME_ID, "Perfect. Let's ship it Thursday morning.", 1470, { pinned: true }],
      ["c2", "Deal. I'll prep the changelog and rollout plan.", 1465],
      [ME_ID, "Thanks Daniel, you're the best 🙌", 1460, { status: "read" }],
    ],
    { pinned: true },
  );

  direct(
    "d3",
    "c3",
    [
      ["c3", "Hi Alex, the retention analysis is ready for review.", 320],
      ["c3", "The 30-day cohort shows a 12% lift after the onboarding update.", 319],
      [ME_ID, "That's a great result. Can you export the charts for the board deck?", 300],
      [
        "c3",
        "Of course. I've attached the summary workbook.",
        120,
        {
          attachments: [
            file("retention", "retention-summary.csv", 18_400, "text/csv", "cohort,day30\nJan,41%\nFeb,44%\nMar,53%\n"),
          ],
        },
      ],
      ["c3", "Let me know if you'd like a deeper segment breakdown.", 118],
    ],
    { unreadCount: 1 },
  );

  direct(
    "d4",
    "c5",
    [
      ["c5", "We need a tagline. Something like 'Messaging, but make it magic'?", 2900],
      [ME_ID, "Ha! Bold. Maybe a bit less sparkly 😄", 2880],
      ["c5", "Fine, fine. Campaign deck is in the shared folder when you're ready.", 2870],
      [ME_ID, "On it. Muting this chat while I focus 🤫", 2860, { reactions: { "😂": ["c5"] } }],
    ],
    { muted: true },
  );

  direct("d5", "c6", [
    ["c6", "Just back from the coast. The light was unreal.", 4300],
    [
      "c6",
      "",
      4298,
      {
        attachments: [
          img("coast-1", "golden-coast.jpg"),
          img("coast-2", "cliffs-sunset.jpg"),
          img("coast-3", "harbor-blue-hour.jpg"),
        ],
      },
    ],
    [ME_ID, "Wow Marcus. That second one is wallpaper material!", 4200],
    ["c6", "Take it, it's yours. I'll send the full-res set later.", 4190],
    [
      "c6",
      "",
      4189,
      {
        attachments: [
          file(
            "contract",
            "photo-licence.pdf",
            245_000,
            "application/pdf",
            "Photo licence agreement (demo document)\n",
          ),
        ],
      },
    ],
  ]);

  direct("d6", "c7", [
    ["c7", "Quick one — a customer asked about our data export options.", 6200],
    [ME_ID, "We support CSV and JSON. PDF reports are coming next quarter.", 6190],
    ["c7", "Perfect, I'll let them know. You're a lifesaver!", 6185],
    [ME_ID, "Anytime 🙂", 6180],
  ]);

  direct("d7", "c4", [
    [ME_ID, "Liam, did the TestFlight build go out?", 8600],
    ["c4", "Yep, build 218 is live for internal testers.", 8590],
    ["c4", "Found a tiny layout glitch on iPhone SE, fixing it tomorrow.", 8588],
    [ME_ID, "Great catch. Thanks!", 8580, { status: "delivered" }],
  ]);

  direct(
    "d8",
    "c8",
    [
      ["c8", "Alex, appreciate the thorough proposal. Let's schedule a call next week.", 20000],
      [ME_ID, "Sounds good, I'll send a few time slots.", 19900],
      ["c8", "Excellent. Looking forward to it.", 19800],
    ],
    { archived: true },
  );

  // ── Groups ──────────────────────────────────────────────────────────────
  group(
    "g1",
    "Product Launch Squad 🚀",
    250,
    ["c1", "c2", "c5", "c10"],
    "Everything for the v3 launch. Keep it focused, keep it kind.",
    [
      ["c5", "Team, launch date is locked: Thursday 9am CET 🎉", 540],
      ["c2", "Backend is ready. Load tests passed with 3x expected traffic.", 530],
      [ME_ID, "Excellent work, everyone. Sofia, how are the final assets?", 520],
      ["c1", "Almost there — final exports land this afternoon.", 515, { reactions: { "👍": ["c2", ME_ID] } }],
      ["c10", "Quick reminder: feature flags need sign-off before the rollout.", 90],
      ["c2", "I'll handle the flags. Mateo, can you prep the rollback script?", 85],
      ["c10", "Already on it 🛠️", 80],
      ["c5", "", 40, { attachments: [img("launch-banner", "launch-banner.png")] }],
      ["c5", "Draft banner for the announcement. Thoughts?", 39],
    ],
    { unreadCount: 4 },
  );
  messages.g1[3].pinned = true;
  messages.g1[5].replyToId = "g1_m4";

  group(
    "g2",
    "Weekend Hikers 🥾",
    160,
    ["c6", "c7", "c9", "c12"],
    "Trails, snacks and questionable decisions.",
    [
      ["c12", "Who's in for Saturday? Forecast says clear skies ☀️", 2600],
      ["c9", "Count me in! Bringing the good trail mix.", 2590],
      ["c7", "I'm in too. 8am meetup at the trailhead?", 2580],
      [ME_ID, "Perfect. I'll bring the camping stove for coffee ☕", 2570, { reactions: { "🔥": ["c6", "c12"] } }],
      [
        "c6",
        "",
        2560,
        { attachments: [img("trail-map", "ridge-trail-map.png"), img("summit-view", "summit-view.jpg")] },
      ],
      ["c12", "Marcus with the cinematic scouting photos again 😂", 2555],
    ],
    { muted: true },
  );

  group("g3", "Design Critique", 330, ["c1", "c9", "c6", "c3"], "Weekly critique and inspiration.", [
    ["c9", "Sharing this week's brand moodboard.", 4800],
    ["c1", "Love the muted palette. Maybe a bolder accent for CTAs?", 4780],
    [ME_ID, "Agreed — an electric cyan could pop against the navy.", 4760],
    ["c3", "From a data perspective, higher contrast CTAs improved clicks by 9% last time.", 4740],
    ["c6", "Photography direction will follow the same palette.", 4720],
  ]);

  group(
    "g4",
    "Q3 Planning",
    210,
    ["c8", "c11", "c3"],
    "Quarterly planning workspace.",
    [
      ["c11", "Reminder: headcount proposals are due Friday.", 30000],
      ["c8", "Thanks Hannah. Let's finalise priorities next week.", 29900],
      [ME_ID, "I'll circulate the draft roadmap tonight.", 29800],
    ],
    { archived: true },
  );

  messages.d7[3].status = "delivered";

  conversations.sort((a, b) => b.lastActivity - a.lastActivity);
  return { contacts, conversations, messages };
}
