/**
 * TEAM NAPA, "My Co-worker Is an AI"
 * Business Communication · Topic 10 · DIU (Nazran Kabir)
 *
 * Slide content for a React + TypeScript web presentation.
 * One entry in `sections` = one full screen. ↓ / ↑ moves one section.
 *
 * Built from:
 *  - TEAM_NAPA_FINAL_SUBMISSION_updated.pdf (Parts A, B, C)
 *  - Dos, Don'ts and Marks Distribution.pdf (rubric: 12 min + 3 min Q&A,
 *    all 6 speak, role-play of the live scene, no reading from slides,
 *    visuals support rather than repeat what is said)
 *
 * Timing: visible sections add up to exactly 720 s (12:00).
 * `notes` are for rehearsal only, the rubric marks you down for reading.
 * `animation` is a suggestion for the component that renders the section.
 */

export type Speaker = "Tashdid" | "Akib" | "Sifat" | "Muntaha" | "Usha" | "Jubair" | "All";
export type Tone = "neutral" | "highlight" | "warn";
export type Icon =
  | "zap" | "alert" | "phone" | "users" | "lock" | "globe" | "message"
  | "shield" | "check" | "search" | "file" | "mail" | "bell" | "scale";

export interface Member {
  name: string;
  id: string;
  /** Role in the live scene (section "live-scene"). */
  sceneRole: string;
}

export interface Card {
  title: string;
  body: string;
  /** Short label shown as a pill, e.g. the barrier type or the year. */
  tag?: string;
  /** A large figure to zoom into, e.g. "Tk 5.03 crore". */
  figure?: string;
  icon?: Icon;
  tone?: Tone;
}

export interface FlowNode {
  label: string;
  sub: string;
  /** Red "noise" label under the node. */
  noise?: string;
  checkpoint?: boolean;
}

export interface Stat {
  value: string;
  label: string;
  tone?: Tone;
}

export interface Step {
  title: string;
  body: string;
  tone?: Tone;
}

export interface MailColumn {
  label: string;
  subject: string;
  lines: string[];
  signature: string;
  verdicts: string[];
  tone: Tone;
}

interface Base {
  id: string;
  /** Small uppercase line above the title. */
  eyebrow: string;
  title: string;
  subtitle?: string;
  speaker: Speaker;
  /** Planned speaking time for this screen. */
  seconds: number;
  /** Rehearsal talking points. Not shown on screen. */
  notes: string;
  /** Suggested motion for this screen. */
  animation: string;
  /** Backup screens are skipped by ↓ but reachable by a key, e.g. "B". */
  hidden?: boolean;
}

export type Section =
  | (Base & { kind: "cover"; team: string; members: Member[]; meta: string })
  | (Base & { kind: "cards"; columns: 2 | 3 | 4; cards: Card[]; footer?: string })
  | (Base & { kind: "flow"; flows: { label: string; nodes: FlowNode[] }[]; footer: string })
  | (Base & { kind: "stats"; stats: Stat[]; source?: string; footer?: string })
  | (Base & { kind: "table"; columns: string[]; rows: string[][]; footer?: string })
  | (Base & { kind: "steps"; steps: Step[]; footer?: string })
  | (Base & { kind: "versus"; left: MailColumn; right: MailColumn; footer: string })
  | (Base & {
      kind: "scene";
      motion: string;
      cast: { role: string; who: string; brief: string }[];
      runOrder: { step: string; seconds: number }[];
    })
  | (Base & { kind: "statement"; chips: string[] })
  | (Base & { kind: "closing"; members: Member[] })
  | (Base & { kind: "team"; members: (Member & { part: string })[] });

export const members: Member[] = [
  { name: "Tauhidul Islam Sifat", id: "262-45-040", sceneRole: "Opening & the scenario" },
  { name: "Tashdid Bin Wahid", id: "262-45-090", sceneRole: "The problem: AI at work & risks" },
  { name: "Md Jubair Hossain Mridha", id: "262-45-025", sceneRole: "The problem: real cases" },
  { name: "Nowrin Jahan Usha", id: "262-45-049", sceneRole: "The fix & checkpoint 1" },
  { name: "Sidratul Muntaha", id: "262-45-039", sceneRole: "The rules & three documents" },
  { name: "Akib Ahmed", id: "262-45-003", sceneRole: "The apology, AI use & close" },
];

export const sections: Section[] = [
  // ─────────────────────────────── OPENING & THE SCENARIO · SIFAT (1:20)
  {
    id: "cover",
    kind: "cover",
    eyebrow: "Business Communication · Topic 10",
    title: "My Co-worker Is an AI",
    subtitle: "How a Bangladeshi company can let AI write, without losing its clients’ trust or its money.",
    team: "TEAM NAPA",
    members,
    meta: "Submitted to Nazran Kabir · Dept. of Innovation & Entrepreneurship, DIU · Section 33 (A)",
    speaker: "Sifat",
    seconds: 20,
    notes: "Hook from memory: the fake MD voice and Tk 8,50,000. Then: “We are TEAM NAPA. Our topic: My Co-worker Is an AI.”",
    animation:
      "Title types in Apple-style, line by line (ease-in-out). Member names arrive as pills that pop in one after another, centred under the title.",
  },
  {
    id: "team",
    kind: "team",
    eyebrow: "The team",
    title: "TEAM NAPA",
    members: [
      { ...members[0], part: "Opening & the scenario" },
      { ...members[1], part: "The problem: AI at work & risks" },
      { ...members[2], part: "The problem: real cases" },
      { ...members[3], part: "The fix & checkpoint 1" },
      { ...members[4], part: "The rules & three documents" },
      { ...members[5], part: "The apology, AI use & close" },
    ],
    speaker: "Sifat",
    seconds: 15,
    notes: "Name the order: Sifat, Tashdid, Jubair, Usha, Muntaha, Akib, and what each covers.",
    animation: "Frosted plastic folder: binder clip pulls off, cover swings on its spine, member prints slide out across the table.",
  },
  // ─────────────────────────────── PART 1 · THE PROBLEM · TASHDID, JUBAIR
  {
    id: "scenario",
    kind: "cards",
    eyebrow: "01 · The scenario",
    title: "Meghna Digital Solutions Ltd.",
    subtitle: "Dhaka · 120 staff · employees use AI to write emails, reports and client replies.",
    columns: 3,
    cards: [
      { icon: "zap", title: "Productivity is up", body: "Drafts that took an hour now take minutes.", tone: "highlight" },
      {
        icon: "mail",
        title: "A wrong email reached a client",
        body: "An AI-written email told Padma Garments the wrong go-live date and licence count.",
        tone: "warn",
      },
      {
        icon: "phone",
        title: "A cloned voice called Finance",
        body: "A fake “MD” on WhatsApp asked for Tk 8,50,000. A call-back stopped it.",
        figure: "Tk 8,50,000",
        tone: "warn",
      },
    ],
    footer: "Our question isn’t “AI or no AI?” It’s how to keep the speed without losing trust.",
    speaker: "Sifat",
    seconds: 45,
    notes: "Two incidents in one week: content failure (wrong email) and identity failure (cloned voice). Land the question in the footer. Hand over to Tashdid.",
    animation:
      "Cards slide up one by one. On the third card, zoom the camera into “Tk 8,50,000”, then ease back out before the footer types in.",
  },
  {
    id: "shift",
    kind: "stats",
    eyebrow: "02 · How AI is changing communication",
    title: "AI is already at every desk, mostly without rules",
    stats: [
      { value: "75%", label: "of knowledge workers use AI at work" },
      { value: "78%", label: "of AI users bring their own tools" },
      { value: "39%", label: "got AI training from their employer", tone: "warn" },
    ],
    source: "Microsoft & LinkedIn, 2024 Work Trend Index",
    footer:
      "In Bangladesh, AI is the English polisher: a junior officer can now write like a senior manager, a real win for inclusion, if someone checks.",
    speaker: "Tashdid",
    seconds: 40,
    notes: "Meghna is normal: 75% use AI, 78% bring their own, 39% trained. Bangladesh angle: AI as English polisher, a win only if someone checks.",
    animation: "Numbers count up from 0. 39% lands last in orange and the camera zooms in on it.",
  },
  {
    id: "risks",
    kind: "cards",
    eyebrow: "02 · Risks and barriers",
    title: "Six risks, six communication barriers",
    columns: 3,
    cards: [
      { title: "Hallucination", body: "AI email gives Padma Garments a wrong date and figures.", tag: "Semantic / accuracy", tone: "warn" },
      { title: "Privacy leak", body: "Staff paste contracts and salary sheets into free AI tools.", tag: "Organisational / legal" },
      { title: "Deepfake fraud", body: "A cloned “MD” voice on WhatsApp asks for urgent money.", tag: "Technological / psychological", tone: "warn" },
      { title: "Loss of personal touch", body: "Every reply sounds the same; old clients feel handled by a machine.", tag: "Psychological / relational" },
      { title: "Over-trust", body: "Staff stop reading drafts because “it’s always fine”.", tag: "Organisational" },
      { title: "Cultural mismatch", body: "AI writes “Hi Karim!” to a senior client who expects “Dear Mr. Karim”.", tag: "Cultural" },
    ],
    speaker: "Tashdid",
    seconds: 50,
    notes: "Explain two risks fully (hallucination, cultural mismatch), name the other four. Each risk is a communication barrier from the course.",
    animation: "Grid builds as a 3 × 2 stagger. Each barrier tag morphs from a dot into its pill.",
  },
  {
    id: "local",
    kind: "cards",
    eyebrow: "02 · Made in Bangladesh",
    title: "Our workplace habits make some risks worse",
    columns: 2,
    cards: [
      { icon: "users", title: "“Sir culture”", body: "Juniors rarely question an order that seems to come from the MD. A cloned MD voice exploits exactly that." },
      { icon: "message", title: "WhatsApp & Imo approvals", body: "Real approvals happen in voice notes, the easiest thing to fake." },
      {
        icon: "search",
        title: "Banglish prompts",
        body: "“client ke bolo delivery next week hobe, polite kore”, AI guesses the missing date, and guesses wrong.",
        tone: "warn",
      },
      {
        icon: "scale",
        title: "PDPO 2025 is now law",
        body: "Personal data needs consent. Pasting client data into a free AI tool is a legal risk, not just a bad habit.",
        tag: "Approved 9 Oct 2025 · gazetted Nov 2025",
      },
    ],
    speaker: "Tashdid",
    seconds: 40,
    notes: "Sir culture, WhatsApp voice-note approvals, Banglish prompts (say it aloud), PDPO 2025. Hand over to Jubair.",
    animation: "The Banglish prompt types itself out character by character inside its card, with a blinking cursor.",
  },
  {
    id: "cases-bd",
    kind: "cards",
    eyebrow: "03 · Bangladeshi cases",
    title: "In Bangladesh, the voice is already being faked",
    columns: 3,
    cards: [
      {
        tag: "Sept 2026 · Parliament",
        figure: "Tk 50,000 · 30,000 · 25,000",
        title: "MPs’ numbers used",
        body: "Hacked phones and voice cloning asked contacts for urgent loans. BTRC began preventive steps.",
      },
      {
        tag: "July 2025 · CID",
        figure: "Tk 5.03 crore",
        title: "Frozen in 13 accounts",
        body: "A cloned voice of Begum Khaleda Zia was used to extort money.",
      },
      {
        tag: "2023 · Shariatpur",
        figure: "Tk 60,000",
        title: "Sent by MFS",
        body: "A fake Imo voice note seemed to come from a cousin in Italy.",
      },
    ],
    footer: "Same pattern every time: familiar voice + urgency + fast channel. Same defence: call back on a number you already know.",
    speaker: "Jubair",
    seconds: 55,
    notes: "Most time on the MP case (Sept 2026, Parliament). Close on the pattern and the defence: call back on a number you already know.",
    animation: "Each figure counts up and the camera zooms onto it, card by card. The footer pattern morphs into three pills: Voice → Urgency → Money.",
  },
  {
    id: "cases-world",
    kind: "cards",
    eyebrow: "03 · International cases",
    title: "Abroad: the company owns every word its AI sends",
    columns: 4,
    cards: [
      { tag: "Deepfake", title: "Arup, Hong Kong · 2024", figure: "HK$200m", body: "15 transfers after a video call where the “CFO” and colleagues were all deepfakes.", tone: "warn" },
      { tag: "Wrong info", title: "Air Canada · 2024", figure: "CA$812", body: "Tribunal: a chatbot isn’t responsible for itself, the airline pays." },
      { tag: "Hallucination", title: "Deloitte Australia · 2025", figure: "A$97,000 refund", body: "Fake references and a made-up court quote in a A$440,000 report." },
      { tag: "Privacy", title: "Samsung · 2023", figure: "AI banned", body: "Engineers pasted source code into ChatGPT; generative AI banned on company devices." },
    ],
    speaker: "Jubair",
    seconds: 45,
    notes: "The company owns every word its AI sends: Arup, Air Canada, Deloitte, Samsung. End with “So what do we do about it?” and hand over to Usha.",
    animation: "Four cards flip in left to right. Air Canada’s card scales up slightly at the end, it is the case the rest of the talk leans on.",
  },
  // ─────────────────────────────── PART 2 · THE FIX · USHA
  {
    id: "checkpoints",
    kind: "flow",
    eyebrow: "01 · Communication process",
    title: "The fix: two human checkpoints",
    subtitle: "Sender → Encoding → Message → Channel → Receiver → Decoding → Feedback. AI now sits inside encoding.",
    flows: [
      {
        label: "One process · an email going out or a request coming in",
        nodes: [
          { label: "Sender", sub: "employee, or a caller who may be fake" },
          { label: "AI encodes", sub: "drafts the email or clones the voice", noise: "noise: hallucination · fake identity" },
          { label: "Human checkpoint", sub: "check the facts · call back to verify", checkpoint: true },
          { label: "Receiver", sub: "client replies · money or data moves" },
        ],
      },
    ],
    footer: "Verify before sending (content) · Verify before acting (identity)",
    speaker: "Usha",
    seconds: 45,
    notes: "The course model: AI sits in encoding and adds content noise and identity noise. A person checks twice: content before sending, identity before acting.",
    animation:
      "Draw each flow left to right: node, then arrow, then node. The red noise labels shake in. The two checkpoint boxes glow and the camera pushes in on them last.",
  },
  // ─────────────────────────────── PART 3 · HOW IT FLOWS · USHA, MUNTAHA
  {
    id: "disclose",
    kind: "table",
    eyebrow: "04 · Should staff disclose AI use?",
    title: "Checkpoint 1: disclose by risk, not by default",
    columns: ["Message", "Disclose?", "Why"],
    rows: [
      ["Routine internal email, grammar polish", "No", "AI is a tool here, like spell-check"],
      ["Client reports, proposals, quotations", "Yes, one footer line", "The client relies on the facts"],
      ["Chatbots and auto-replies", "Always", "People must know it’s not a human"],
      ["Apology, condolence, HR, conflict", "Don’t use AI at all", "Sincerity needs a human voice"],
      ["Inside the company", "Always", "The manager must know what to check"],
    ],
    footer: "Footer line: “Prepared with AI assistance and reviewed by [name, designation].”",
    speaker: "Usha",
    seconds: 45,
    notes: "AI told us “always disclose”; too simple, so we built this table. Read the footer line aloud. Hand over to Muntaha.",
    animation: "Rows reveal one per beat. “Don’t use AI at all” lands in orange with a small shake.",
  },
  {
    id: "actions",
    kind: "steps",
    eyebrow: "04 · Recommendations",
    title: "Five rules that make the checkpoints stick",
    steps: [
      { title: "AI is a junior intern", body: "It drafts; a named human checks and owns every client message." },
      { title: "Two-channel rule for money", body: "No payment on a voice, video or chat request alone: call back, then approve in writing." },
      { title: "Approved tools only", body: "Business AI accounts that don’t train on our data; never paste personal data or contracts." },
      { title: "Correct fast and honestly", body: "When AI gets it wrong, a human apologises, fixes it and explains the new check." },
      {
        title: "Design mistakes out (poka-yoke)",
        body: "Dates and prices pulled from the contract, not typed by AI · 24-hour hold on new bank accounts · approvals only in the ERP · a deepfake drill every quarter.",
        tone: "highlight",
      },
    ],
    speaker: "Muntaha",
    seconds: 50,
    notes: "Rule 5 is our own insight: design the mistake out so checking is the backup.",
    animation: "Steps stack in one by one; a mouse cursor drags step 5 into place and it expands to show its detail.",
  },
  // ─────────────────────────────── PART 4 · THE SOLUTION · MUNTAHA, AKIB
  {
    id: "docs",
    kind: "cards",
    eyebrow: "05 · Document portfolio",
    title: "The solution: three documents, ready to send",
    columns: 3,
    cards: [
      {
        icon: "file",
        tag: "MDS/HR/2026/07",
        title: "Responsible AI Communication Guideline",
        body: "Core rule: AI drafts, a human owns. Do/don’t table, disclosure footer, two checkpoints. From recommendations 1 & 3.",
      },
      {
        icon: "mail",
        tag: "To: Mr. Rafiqul Karim",
        title: "Apology email to Padma Garments",
        body: "Go-live 15 Dec (not 5 Dec) · 30 licences (not 50) · free training · 20 free licences for 3 months. From recommendation 4.",
      },
      {
        icon: "bell",
        tag: "MDS/ADM/2026/41",
        title: "Deepfake warning notice to staff",
        body: "The fake MD call, the warning signs, four steps, plus a Bangla summary for every employee. From recommendation 2.",
      },
    ],
    speaker: "Muntaha",
    seconds: 45,
    notes: "Each document comes from a finding. Mention format: reference numbers, policy number, effective date 1 Dec 2026.",
    animation: "Three paper sheets fly in and fan out; each one’s reference number types on its top edge.",
  },
  {
    id: "notice",
    kind: "steps",
    eyebrow: "05 · From the warning notice",
    title: "Checkpoint 2: if a voice asks for money",
    steps: [
      { title: "Stop", body: "Don’t act on a payment or data request made only by voice, video, chat or email.", tone: "warn" },
      { title: "Call back", body: "Use the number in the company directory, never the number that called you." },
      { title: "Check", body: "Every payment needs written approval in the ERP from two authorised signatories." },
      { title: "Report", body: "Tell the IT & Compliance Desk at once · Ext. 204." },
    ],
    footer: "Nobody, not even the MD, will ever be angry with you for checking.",
    speaker: "Muntaha",
    seconds: 40,
    notes: "Four words. Say the Bangla line from memory. End on the footer line. Hand over to Akib.",
    animation: "The four words appear as big pills on one centred line, then each pill morphs open into its card.",
  },
  {
    id: "critique",
    kind: "versus",
    eyebrow: "06 · AI vs Human critique",
    title: "Checkpoint 1 in action: the apology email",
    left: {
      label: "AI draft",
      subject: "Apology for the inconvenience",
      lines: [
        "Dear [[Valued Client]],",
        "We apologise for [[any inconvenience]] caused by [[the incorrect information]] in our last email.",
        "We are taking [[the necessary steps]] to make sure this does not happen again.",
        "Thank you for your patience.",
      ],
      signature: "[[The Meghna Digital Team]]",
      verdicts: ["Vague", "No correct facts", "Nobody responsible"],
      tone: "warn",
    },
    right: {
      label: "Our version",
      subject: "Correction: go-live date and licence count",
      lines: [
        "Dear [[Mr. Karim]],",
        "Our last email gave you the wrong details. Go-live is [[15 Dec, not 5 Dec]], and you have [[30 licences, not 50]].",
        "[[That was my mistake, not the tool’s.]] From now on, a second person checks every client email.",
        "Can I [[visit your Gazipur office]] this week to set it right?",
      ],
      signature: "[[Nusrat Jahan]], Senior Account Manager",
      verdicts: ["Named", "Corrected", "Owned", "Local"],
      tone: "highlight",
    },
    footer: "An apology must name the error, fix it, and show a responsible person. The AI draft did none of the three.",
    speaker: "Akib",
    seconds: 45,
    notes: "Three changes: greeting by name (cultural fit), the correction table (accuracy), owning the mistake (honesty). Gazipur visit = local norm.",
    animation: "Split screen. A mouse cursor drags each weak AI line across to the right, where it morphs into the improved line.",
  },
  {
    id: "ai-use",
    kind: "stats",
    eyebrow: "06 · How we used AI",
    title: "We used AI, then questioned it and proved it",
    stats: [
      { value: "13", label: "key prompts logged" },
      { value: "4", label: "tools: ChatGPT, Claude, Gemini, Perplexity" },
      { value: "10", label: "facts confirmed against real sources" },
      { value: "1", label: "AI-invented case caught and removed", tone: "warn" },
    ],
    footer:
      "We asked deeper: “Why?” · “Argue against yourself” · “How would this work in Bangladesh?” · “What would a senior manager criticise?”",
    speaker: "Akib",
    seconds: 40,
    notes: "Tell the invented-case story: searched Prothom Alo, The Daily Star, bdnews24; it didn’t exist; we removed it.",
    animation: "Counters roll up; the orange “1” lands last with a camera zoom and a red strike-through on a fake headline.",
  },
  // ─────────────────────────────── ENDING · AKIB
  {
    id: "close",
    kind: "statement",
    eyebrow: "Conclusion",
    title: "AI drafts. A human owns.",
    subtitle: "Don’t ban AI. Put people at the two checkpoints that matter.",
    chips: ["Checkpoint 1 · before a message goes out", "Checkpoint 2 · before money moves"],
    speaker: "Akib",
    seconds: 25,
    notes: "From memory: faster and better English, but AI can’t carry responsibility, relationships or identity. AI drafts. A human owns.",
    animation: "Title types in, centred. The two checkpoint pills from the flow screen morph back in underneath it.",
  },
  {
    id: "thanks",
    kind: "closing",
    eyebrow: "TEAM NAPA",
    title: "Thank you. Questions?",
    members,
    speaker: "All",
    seconds: 0,
    notes: "Q&A is 3 minutes and goes to any member at random. Answer in one or two sentences, then stop.",
    animation: "Names and IDs pop in as a centred grid.",
  },
  {
    id: "backup-qa",
    kind: "table",
    hidden: true,
    eyebrow: "Backup · likely questions",
    title: "Q&A prep",
    columns: ["If they ask…", "Short answer"],
    rows: [
      ["Why not just ban AI?", "Samsung banned it, then built its own tools. A ban loses speed and English quality; checkpoints keep both."],
      ["Who is responsible when AI is wrong?", "The sender and the company, Air Canada lost exactly that argument."],
      ["Why not disclose AI every time?", "Grammar help is like spell-check. Disclosure matters where the reader relies on the facts."],
      ["How do you know your cases are real?", "Every fact was checked against a news or official source; one AI-suggested case failed and was removed."],
      ["What is poka-yoke?", "Designing the process so the error can’t happen, e.g. dates pulled from the contract, not typed by AI."],
      ["What changed with PDPO 2025?", "Personal data needs consent, so pasting client data into a free AI tool is now a legal risk."],
    ],
    speaker: "All",
    seconds: 0,
    notes: "For practice. Answer in one or two sentences, then stop.",
    animation: "None, static.",
  },
];

/** Visible screens only, what ↓ steps through. */
export const visibleSections = sections.filter((s) => !s.hidden);

/** Total planned time in seconds (should be 720 = 12:00). */
export const totalSeconds = visibleSections.reduce((sum, s) => sum + s.seconds, 0);

/** Seconds each member speaks outside the live scene. */
export const secondsBySpeaker = visibleSections.reduce<Record<string, number>>((acc, s) => {
  acc[s.speaker] = (acc[s.speaker] ?? 0) + s.seconds;
  return acc;
}, {});
