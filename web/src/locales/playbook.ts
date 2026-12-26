// ShareMyMemo (2026): built-in playbook ("场景提示词中心"). The scenarios are adapted from the
// companion handbook shipped with the Chinese patch pack, structured for in-app copy & paste.
import type { Lang } from "../i18n";

export type PlaybookItem = {
  id: string;
  title: string;
  /** When to use this scenario. */
  when: string;
  /** The text to copy and send to the AI. */
  prompt: string;
  /** Follow-up to send when the AI only answered in chat or didn't really save anything. */
  again?: string;
  /** What a normal, correct reply looks like. */
  expect: string;
  /** Extra tip shown under the card. */
  tip?: string;
};

export type PlaybookGroup = { id: string; title: string; hint: string; items: PlaybookItem[] };
export type Shortcut = { label: string; text: string };

export type Playbook = {
  intro: { title: string; habits: string[]; note: string };
  groups: PlaybookGroup[];
  rules: { title: string; hint: string; text: string };
  shortcuts: { title: string; hint: string; items: Shortcut[] };
};

const en: Playbook = {
  intro: {
    title: "Three small habits that make handoffs work",
    habits: [
      "Always call a project by the same name — “【project】” in every prompt below. If you call it “poster project” in one app and “holiday design” in the next, the AI treats them as two unrelated things and the handoff breaks.",
      "Before you leave an AI, send a handoff prompt; after you arrive at the next one, send a take-over prompt. The pair is what keeps progress from getting lost.",
      "Let the AI decide whether something is a memory or a document and which topic it belongs in. You only look at its last sentence: if it asks you to do something, either accept the change on the Changes page or paste the new document on the Documents page.",
    ],
    note: "Prerequisite: the AI you are talking to is already connected to ShareMyMemo. If it says “I can't find that tool”, switch to a connected AI — it isn't your wording.",
  },
  groups: [
    {
      id: "handoff",
      title: "Handoffs between AIs",
      hint: "A project moving from one AI to another and back again.",
      items: [
        {
          id: "handoff-simple",
          title: "The simplest one-liner: hand a project over",
          when: "You just finished something in one AI and want the next AI to pick it up — no long checklist.",
          prompt:
            "Save 【project】 into ShareMyMemo so I can continue in another AI.\n- If it is a big project that needs a full handover: write it as a document titled 【project】 (background, progress so far, decisions made, next steps).\n- If it is just a small lesson or tip: store it as one memory.\nWhen done, tell me where you put it and whether anything needs my confirmation.",
          again:
            "You only said that in this chat — other AIs cannot see it. Please actually write it into ShareMyMemo as described (a document for a full project handover, one memory for a small lesson), then tell me when it is saved.",
          expect:
            "It says whether it wrote a document or a memory, under what name, and whether you need to accept something on the Changes page.",
          tip: "Rule of thumb: big project, full handover → document; small lesson → memory.",
        },
        {
          id: "takeover-simple",
          title: "The simplest one-liner: pick it up in a new AI",
          when: "Your first message in a new AI for a project you handed over.",
          prompt:
            "Read what ShareMyMemo has about 【project】 — the document and the related memories — then tell me where we left off and what the next step is, and we will continue from there.",
          again:
            "Do not guess from this chat. Please actually search ShareMyMemo for 【project】, read the latest document and memories, then tell me the latest decisions and the next step.",
          expect: "It summarises the latest progress and next step, and asks whether to continue from there.",
          tip: "Keep the same project name every time — that is how both AIs find the same record.",
        },
        {
          id: "leave",
          title: "Leaving: hand the project over",
          when: "Before you close one AI and open another to continue a project.",
          prompt:
            "I'm switching to another AI to continue 【project】, so please hand over the progress first. Search ShareMyMemo for the “【project】 handoff card”, related memories and existing documents, then decide yourself how to store things and which topic they belong in — no need to ask me:\n\n1. Current progress and decisions (the main part): what we concluded and why, what is done, what is in progress, what the next AI should do first — update the “【project】 handoff card” (topic “Projects”; create it if it doesn't exist, update the existing one rather than making a duplicate). Read the old version first and keep unfinished items.\n2. My personal preferences and working taboos: if I just mentioned a long-term habit (“from now on answer like this…”), store it separately in a suitable topic (e.g. “How to work with me”) — don't mix it into the handoff card.\n3. Content too long for one memory:\n   - If a matching document already exists in ShareMyMemo: read its latest full text first, merge only what changed, keep the other sections, and tell me clearly that “document changes need to be accepted on the Changes page to take effect”.\n   - If no document exists and the content really deserves its own page: do not pretend you created it. Put the complete text in a code block for me and walk me through pasting it on the Documents page in ShareMyMemo. If trimming it fits into the handoff card or a normal memory, trim first instead of creating documents freely.\n\nNever write passwords or verification codes. When done, report in three groups: ① already in effect; ② waiting for me to accept on the Changes page; ③ needing me to paste a new document (with the full text and steps). Don't tell me “it's saved” when it isn't in effect yet.",
          again:
            "You only summarised this in our chat — other AIs can't see that. Please actually write it into ShareMyMemo as you decided (update the handoff card, store preferences separately), then tell me item by item what is already in effect and what still needs me.",
          expect:
            "Most of the time it says the handoff card is updated and in effect. If it says a change is waiting for you, open Changes and click Accept before you go. If it hands you a full document, paste it on the Documents page once, then reply “done, confirm you can read it”.",
        },
        {
          id: "join",
          title: "Arriving: take over in a new AI",
          when: "Your first message to a new AI that should continue 【project】.",
          prompt:
            "I just came over from another AI to continue 【project】. Please search ShareMyMemo for the “【project】 handoff card” and the latest memories about 【project】, read the newest content carefully, and don't substitute your own guesses.\n\nFirst check four things with me in plain words:\n1. What direction and reasons were decided before;\n2. What has been finished;\n3. Whether another AI changed any conclusion or progress recently;\n4. Which step we should continue with first.\n\nBefore I confirm, don't rush to change files or redo things. If you can't find a handoff record in ShareMyMemo, just say “not found” — don't make it up.",
          again:
            "Stop for a moment. Did you get that progress from ShareMyMemo, or are you guessing? Please actually read the latest “【project】 handoff card” first, list for me what differs from your old impression, and continue only after I confirm.",
          expect:
            "It repeats “done / decided / next step / risks” and asks whether it understood correctly and should start with step X. Skim it, reply “yes, go on with step X”.",
        },
        {
          id: "back",
          title: "Going back to the original AI",
          when: "You return to the original chat window after working in another AI. This is the easiest case to get wrong — always send this.",
          prompt:
            "I left you for a while to work on 【project】 in another AI, so the progress you remember in this chat is out of date. Please don't continue from what we discussed earlier.\n\nFirst read the “【project】 handoff card” and the latest memories about 【project】 from ShareMyMemo again, compare them with the version you had in this chat, and tell me:\n1. Which conclusions and progress were added or changed by the other AI;\n2. Which files or plans were touched;\n3. What we should do first given the latest progress.\n\nCheck these changes with me first, and act only after I confirm.",
          again:
            "The “just now” you remember is the progress before I left. I moved things forward in another AI in between. Please use the latest handoff card you just re-read from ShareMyMemo as the source of truth and read its content back to me.",
          expect: "It lists “what changed while you were away” instead of repeating the topic from two hours ago.",
        },
        {
          id: "helper",
          title: "A quick favour from another AI, then back",
          when: "You pull in a third AI for one small task and want the result brought back to the main line without overwriting the handoff card.",
          prompt:
            "Please help with one specific small question in 【project】: 【what you want it to do】.\n\nWhen done, if the result affects the rest of the project, write the conclusion into ShareMyMemo: first search and read the existing “【project】 handoff card”, then add or update only your part on top of it, keeping everything else as it was (e.g. “【subtask】 result this time: …”). Don't create a pile of scattered notes and don't delete other people's progress. Tell me whether it really got saved and is in effect.",
          again:
            "I don't see that part in the handoff card. Please search ShareMyMemo for 【subtask keyword】 on its own to see whether it was written as a separate memory; if it wasn't saved, say so plainly and add the conclusion we just agreed on to the handoff card.",
          expect:
            "The helper AI appends its own part to the handoff card. Back in the main AI, send: “Another AI just handled 【subtask】 and wrote the result to ShareMyMemo. Re-read the latest handoff card, tell me whether that part is done, what it concluded, and whether the plan changed, then let's continue with 【next step】.”",
        },
        {
          id: "parallel",
          title: "Several AIs working on one project at once",
          when: "One AI drafts a plan while another organises data, and both write to the same handoff card.",
          prompt:
            "Several AIs will work on this project at the same time. Every time before you update the “【project】 handoff card” in ShareMyMemo, you must re-read its latest content, keep what the other AIs just wrote, and change only the small part you are responsible for. Never overwrite the whole thing with the old version you remember from a few minutes ago.\n\nIf you find a new conclusion from another AI that differs from what we agreed, stop and show me both sentences side by side so I can decide — don't quietly overwrite it.",
          expect: "It agrees to re-read before writing, and brings conflicting conclusions to you instead of overwriting them.",
        },
        {
          id: "tidy",
          title: "Tidying a handoff card that grew too long",
          when: "The handoff card is full of obsolete intermediate steps and the AI starts losing the point.",
          prompt:
            "【project】 just finished a stage. Please read the “【project】 handoff card” in ShareMyMemo and tidy it up:\n1. Merge finished, no-longer-tracked trivial steps into one or two sentences;\n2. Delete abandoned plans, keeping only the conclusions that still apply;\n3. Update “next step” to the first three things of the next stage;\n4. Keep the long-term requirements I set.\n\nAfter editing, tell me what outdated content you removed and what it looks like now, and confirm the save is in effect.",
          expect: "It reports what it removed and how it was condensed, and confirms the save took effect.",
        },
      ],
    },
    {
      id: "daily",
      title: "Everyday recall, saving and fixing",
      hint: "Useful even when you're not handing anything over.",
      items: [
        {
          id: "start",
          title: "New chat: let the AI know who I am and how I like to work",
          when: "At the start of a new conversation, before any real work.",
          prompt:
            "Before we start, please read what ShareMyMemo knows about my working preferences, background and what I'm currently working on, then tell me briefly: what answer style you think I like, and what I care about most right now. If nothing is stored yet, just say so — we'll build it up over time.",
          expect: "It summarises your preferences and current priorities, or plainly says nothing is stored yet.",
        },
        {
          id: "ask",
          title: "Forgot what was decided earlier",
          when: "You remember a decision was made but not the details.",
          prompt:
            "I forgot how 【project】 was decided before. Please search ShareMyMemo for related records and list the conclusions, reasons and approximate dates about 【specific question】. Distinguish what was actually decided from what was only an option at the time.",
          again:
            "Please don't just say “no” from memory. Try another keyword — for example only 【core name / product / a shorter word】 — and don't limit the search to one topic. If it's still not there, tell me plainly “really not found”.",
          expect: "It lists conclusions with reasons and dates, separating final decisions from discarded options.",
        },
        {
          id: "decide",
          title: "Record a decision we just made",
          when: "You just settled on something and want it to stick.",
          prompt:
            "Please record this decision in ShareMyMemo: about 【project】, we decided 【the decision】, because 【the reason】. Decide yourself which topic to use and whether it goes into the project handoff card or a separate memory. Search for older related decisions first: if this overrides one, update that old record instead of keeping two conflicting ones. Tell me whether it's in effect or needs my confirmation.",
          expect: "It searches for an older decision first, then saves or updates it and tells you whether it is in effect.",
        },
        {
          id: "habit",
          title: "Record a long-term habit, rule or taboo",
          when: "You want every AI to follow a lasting preference from now on.",
          prompt:
            "Please record this long-term habit of mine in ShareMyMemo so that all future answers and work follow it: 【e.g. give me the conclusion before the reasons; no jargon; back up files before editing】. Decide which topic fits (preferences usually go under “How to work with me”). Search for similar or opposite old preferences first; if there is a conflict, tell me before merging, and don't store several duplicates.",
          expect: "It checks for existing preferences, stores one clean entry, and says whether it is in effect.",
        },
        {
          id: "fix",
          title: "A stored memory is wrong or out of date",
          when: "You spot an old conclusion that no longer holds.",
          prompt:
            "The record in ShareMyMemo about 【keyword of the old conclusion】 is wrong or out of date now. Search for it first, see whether it is a single memory or part of a document, and show me the original text to confirm:\n- If it's a single memory: update the whole entry to this accurate new version, keeping the parts that still apply: 【complete new conclusion, understandable without this chat】.\n- If it's in a document: read the latest full text first, change only the relevant paragraphs, leave the rest alone, then submit the document update and remind me whether I need to accept it on the Changes page.\nAfterwards confirm: if another AI reads it now, does it get the new version?",
          tip: "If you're unsure, send only the first sentence first so the AI shows you the original text; check it, then reply “yes, that's the one — change it to …”. Archived memories can also be permanently deleted from the Memories page (two clicks within 3 seconds, cannot be undone).",
          expect: "It shows the original, then updates it and tells you whether the change is in effect or waits on the Changes page.",
        },
        {
          id: "archive",
          title: "Set aside a memory that no longer applies",
          when: "An old project, habit or decision is obsolete but you want to keep the history.",
          prompt:
            "The memory in ShareMyMemo about 【obsolete thing / old project / old habit】 no longer applies. Search for it and show me which one it is; after I confirm, archive it (meaning it won't be used as a current conclusion in everyday work and search any more, while the history stays on record). Don't touch other similar records.",
          expect: "It shows you the memory, archives only that one after you confirm, and leaves similar records alone.",
        },
        {
          id: "lazy",
          title: "Lazy save: “you decide where this goes”",
          when: "You just finished a long conversation and can't be bothered to split preferences, progress and background yourself.",
          prompt:
            "Please save 【what we just discussed / or: the following content】 into ShareMyMemo. Whether to save it, whether it becomes a memory or a document, and which topic — all up to you, don't ask me:\n\n1. Filter out small talk, temporary exploration and one-off chatter; never write passwords or verification codes.\n2. Sort what's worth keeping:\n   - Project progress, decisions and reasons, next steps: update the “【project】 handoff card” (create it if missing), keep it concise;\n   - My long-term preferences and taboos: store separately in a suitable topic (e.g. “How to work with me”), merging duplicates first;\n   - Systematic, longer background or plans: if a document exists, read its latest full text and merge, reminding me that document changes need to be accepted on the Changes page; if a new document is really needed, don't pretend you created it — put the full text in a code block and teach me how to paste it on the Documents page.\n3. Report back in three groups: already in effect / waiting for me on the Changes page / needing me to paste a new document. If it's all duplicate content, just say “already stored, nothing new”.",
          again:
            "Don't write yet. First list what you plan to save for me: how each entry would read and which topic (or document) it goes in. I'll tick the ones I want, then you save them by the rules above.",
          expect: "It sorts the content into handoff card, preferences and documents, then reports in the three groups.",
        },
        {
          id: "quiet",
          title: "Brainstorming that should stay out of memory",
          when: "You're exploring an idea and don't want it treated as a decision later.",
          prompt:
            "Next we'll brainstorm 【an idea that isn't mature yet】. This is only a temporary discussion — do not write it into ShareMyMemo. Unless I explicitly say “save this”, don't write anything to the memory store.",
          expect: "It keeps the discussion out of ShareMyMemo and only saves when you say so.",
        },
      ],
    },
    {
      id: "docs",
      title: "Working with documents",
      hint: "ShareMyMemo's two rules: AIs can only edit existing documents, and every document change waits for your Accept.",
      items: [
        {
          id: "background",
          title: "Ask for a full “project background” document",
          when: "A new project has thick background material that every AI should be able to look up.",
          prompt:
            "Please write a complete “【project】 background guide” for 【project】 (clear headings and lists), covering: background and goals, the core plan and its boundaries (what we won't do), key rules and taboos that were decided, where important files and materials are, and reading guidance for the next AI. Keep real-time progress and next steps brief here — those live in the handoff card memory; this guide holds only what stays stable for a long time.\n\nPut the complete text in a code block for me, don't write it to the memory store yet, and don't include passwords or sensitive accounts. When done, tell me in plain words what title to use when I create it on the Documents page.",
          expect:
            "It hands you the full text in a code block and suggests a title. You then create the document on the Documents page and paste it in once; after that, AIs can update it themselves.",
        },
        {
          id: "docnew",
          title: "After you paste a new document: ask the AI to confirm it can read it",
          when: "You just created a document on the Documents page from the AI's full text.",
          prompt:
            "I've created and saved the document you gave me on the Documents page of ShareMyMemo. Please actually search for and read it now, confirm you can read it, and tell me whether we can go on.",
          expect: "It reads the document back and confirms. If it says it can't find it, check the title you pasted.",
        },
        {
          id: "docedit",
          title: "Change only one paragraph of a document",
          when: "A long document is mostly right but one section needs updating.",
          prompt:
            "Please update the document 《【project】 background guide》 in ShareMyMemo (search first if the name isn't exact): read its current full text first, change only 【e.g. the “budget” paragraph / a specific rule】 to: 【your new requirement】. Don't delete or change any other sections or lists. After submitting the whole update, tell me whether I need to accept it on the Changes page to make it take effect, and if so, remind me to do it before switching to the next AI.",
          tip: "Document changes never take effect by themselves: open Changes, find the pending document change, read the diff and click Accept — only then will the next AI read the new version.",
          expect: "It submits the update and tells you to accept it on the Changes page before moving on.",
        },
      ],
    },
    {
      id: "rescue",
      title: "When the AI's answer worries you",
      hint: "Copy the matching line back to the AI. No jargon needed.",
      items: [
        {
          id: "justsay",
          title: "It only said “OK, I'll remember that”",
          when: "You're not sure it actually wrote anything.",
          prompt:
            "Don't just agree verbally. Did you really write this into the ShareMyMemo memory store, or did you only remember it in this chat? Please actually write it into ShareMyMemo now, confirm it can be found by other AIs, and tell me if you still need me to click confirm.",
          expect: "It actually calls the memory tools, then reports what is in effect and what needs your confirmation.",
        },
        {
          id: "notlive",
          title: "“Submitted” doesn't mean “in effect”",
          when: "It says a change was submitted, and you're about to switch to another AI.",
          prompt:
            "“Submitted” and “in effect” are two different things. Tell me in plain words: is this change the latest visible version right now, or is it lying on the Changes page waiting for me to accept? If I need to click, say so clearly.",
          expect: "It says either “already in effect, other AIs can read it now” or “waiting on the Changes page”.",
        },
        {
          id: "nosearch",
          title: "It said “not found” — did it really search?",
          when: "You're sure something was stored before.",
          prompt:
            "Did you actually search ShareMyMemo just now? Please search again right now with a shorter keyword (for example only 【keyword】). If it's still not there, say plainly that it really wasn't found — don't guess.",
          expect: "It searches again with a shorter keyword and reports the actual results.",
        },
        {
          id: "cantconnect",
          title: "It says “can't connect to the memory store”",
          when: "The AI reports it cannot reach ShareMyMemo.",
          prompt:
            "Tell me in plain words which case this is: ShareMyMemo itself erroring or not responding, this chat not having the memory feature attached, or a network/permission problem? If it's an error, paste the exact error message to me — don't try to work around it by digging into files on my computer.",
          expect: "It names the cause in plain words. Check Connectors in ShareMyMemo to see whether this app is connected and recently active.",
        },
        {
          id: "showme",
          title: "It wants to change content without showing you the original",
          when: "Before any change you're not sure about.",
          prompt:
            "Don't submit yet. Send me the complete content you plan to write into ShareMyMemo exactly as it is (if it's an edit, show the old and new side by side). I'll confirm, then you write.",
          expect: "It shows the full proposed content (and old vs new for edits) before writing.",
        },
        {
          id: "password",
          title: "It's about to save a password or verification code",
          when: "Any sensitive information shows up in the conversation.",
          prompt:
            "Stop — never write passwords, verification codes, keys or bank card details into ShareMyMemo. Remove those items and keep only the normal work conclusions without passwords.",
          expect: "It removes the sensitive items and saves only the safe conclusions.",
        },
        {
          id: "crosscheck",
          title: "You suspect it remembered something wrong",
          when: "Two AIs seem to disagree about the latest state.",
          prompt:
            "Don't worry about who submitted what — search and read the latest effective content about 【project】 in ShareMyMemo right now and tell me what the current conclusion is.",
          expect: "It reads the latest effective content and tells you the current conclusion.",
        },
      ],
    },
  ],
  rules: {
    title: "Paste these rules into your AI's custom instructions once",
    hint: "Put this in the “personal preferences / custom instructions / project rules” settings of the AIs you use most. After that, the short commands below are enough for everyday handoffs.",
    text:
      "When a task involves my background preferences, past decisions or a project I'm working on, please use the ShareMyMemo (SMM) connected to this session. Before writing anything, decide yourself what to store and which topic it belongs in — don't make me do the technical sorting — and strictly follow these rules:\n\n1. Auto-sorting (search for duplicates first, then decide where to write):\n   1) Project progress, decided conclusions and reasons, current blockers, next steps: prefer a normal memory (project-related ones go in the “Projects” topic). If a “【project】 handoff card” already exists, read its latest text and merge into the same card, keeping unfinished items; don't create scattered duplicate notes. Keep each memory concise and understandable outside this chat; if too long, extract the key points instead of stuffing it in.\n   2) My long-term preferences, answer style and taboos: store separately in a suitable topic (usually “How to work with me”), merge duplicates first, don't mix them into the handoff card.\n   3) Systematic, longer background material, complete plans or checklists:\n      - If a matching document exists in SMM: read its latest full text first, merge only the changes, keep the other sections, submit the whole update, then clearly remind me that “it needs to be accepted on the Changes page to take effect”.\n      - If a new document is really needed: you cannot create documents through tools, and must never claim you did! Put the complete text in a code block for me and walk me through pasting it on the Documents page of SMM; once I reply that it's created, search and read it to confirm. If trimming it fits in a memory, prefer that over creating documents.\n\n2. Reading and safety:\n   4) Before any task involving project background or handoffs, actually search and read SMM's latest records (read the handoff card if there is one, and any related guide document too); don't guess from old chat memory; if nothing is found, say so plainly.\n   5) Never write passwords, keys, verification codes or bank card details into SMM; when I say “don't record this”, never write it.\n\n3. Reporting (plain words, the truth):\n   6) After every write, tell me item by item which category it falls into: ① already in effect and readable by other AIs now; ② submitted but still waiting for me to accept on the Changes page (if it isn't in effect, say so); ③ needing me to paste a new document (with full text and steps); ④ duplicate content, not written; ⑤ read or write error (with the exact error). Don't say “remembered” without actually calling the tools.",
  },
  shortcuts: {
    title: "After pasting the rules: short commands for every day",
    hint: "Only works once the rules above are in the AI's custom instructions.",
    items: [
      {
        label: "Before leaving (hand over)",
        text: "Hand over 【project】 by the rules: decide yourself whether it becomes a memory or a document and which topic, then tell me what is in effect and what needs me.",
      },
      {
        label: "Arriving at a new AI (take over)",
        text: "By the rules, read the “【project】 handoff card” and the latest related material from SMM (including any project guide document), repeat the progress and next steps first, and act only after I confirm.",
      },
      {
        label: "Back to the original AI (avoid stale memory)",
        text: "I worked on 【project】 in another AI in between. The progress in this chat is out of date. By the rules, re-read the latest handoff card and related material in SMM, tell me what changed first, then continue.",
      },
      {
        label: "Quick save of something",
        text: "Save the key points above into SMM by the rules: decide yourself whether it's a memory or a document, and report the result by the rules.",
      },
    ],
  },
};

const zhCN: Playbook = {
  intro: {
    title: "先记住三个小习惯",
    habits: [
      "同一个项目，永远叫同一个名字：下面提示词里的【项目名】每次都填同一个，比如一直叫“年货节海报”。别这次叫“海报项目”、下次叫“年货设计”，AI 会当成两件不相干的事，交接就断了。",
      "走前“交班”，到后“接班”：离开一个 AI 前发一句交班话，到新 AI 先发一句接班话。这一对是进度不丢的关键。",
      "存成记忆还是文档、放哪个分类，全让 AI 自己定。你只盯它最后一句话：要你配合时，要么去「变更」页点「接受」，要么把全文粘到「文档」页新建一篇。",
    ],
    note: "前提只有一个：你正在用的这个 AI 已经连好了 ShareMyMemo。如果它说“连不上 / 没有这个工具”，换一个连好的 AI 发同样的话就行，不是提示词的问题。",
  },
  groups: [
    {
      id: "handoff",
      title: "交接接力",
      hint: "项目在几个 AI 之间来回切换时用。",
      items: [
        {
          id: "handoff-simple",
          title: "最简单的一句：把项目交给下一个 AI（交出）",
          when: "在一个 AI 里做完一段，想换另一个接着做，不想背一长串要求。",
          prompt:
            "把【项目名】写进 ShareMyMemo，方便我换个 AI 接着做。\n- 如果是大项目、需要完整交接的：写成一篇文档，标题就叫【项目名】，把背景、现在做到哪、定过的结论、下一步都写进去。\n- 如果是小经验、小教训：存成一条记忆就行。\n写好后告诉我存在哪、有没有需要我确认的。",
          again:
            "你只是在这里说了一遍，别的 AI 看不到。请真的按上面说的写进 ShareMyMemo（大项目写成文档，小经验存一条记忆），写完告诉我。",
          expect:
            "它会说清楚是写了文档还是存了记忆、放在哪，以及有没有需要你去「变更确认」页点接受的内容。",
          tip: "一句话规则：大项目要完整交接 → 写成文档；小经验小教训 → 存成记忆。",
        },
        {
          id: "takeover-simple",
          title: "最简单的一句：换个 AI 接着做（接续）",
          when: "打开一个新的 AI，想让它接着之前的项目继续。",
          prompt:
            "读取 ShareMyMemo 里关于【项目名】的文档和记忆，先告诉我做到哪了、下一步该做什么，然后我们接着做。",
          again:
            "别凭这段聊天猜。请真的去 ShareMyMemo 搜【项目名】，把最新的文档和相关记忆读一遍，再告诉我最新的结论和下一步。",
          expect: "它会复述最新进度和下一步，问你从哪继续。",
          tip: "每次都用同一个项目名，两个 AI 才能找到同一份记录。",
        },
        {
          id: "leave",
          title: "离场交班：干到一半，准备换个新 AI 接着做",
          when: "准备关掉一个 AI、换另一个 AI 继续之前发这段话。存成什么、放哪个分类由它自己判断。",
          prompt:
            "我要换去另一个 AI 接着做【项目名】，先帮我把进度交个班。请先搜索 ShareMyMemo 看看有没有“【项目名】交接卡”、相关记忆和已有文档，然后根据内容自己判断该怎么存、放哪个分类，不用问我：\n\n1. 项目当前进度和决定（主要部分）：我们定了什么结论和原因、做完了什么、正在做什么没做完、下一个 AI 接手第一件事做什么——更新到“【项目名】交接卡”（放在“项目”分类，没有就新建；有就更新原来那条，别重复新建）。先读旧版，还没做完的旧事项保留。\n2. 我的个人偏好和协作禁忌：如果我刚提过“以后回答要怎么怎么样”这类长期习惯，单独存到合适的分类（比如“如何与我协作”），别混进项目交接卡里。\n3. 太厚、放不进一条记忆的内容：\n   - 如果 ShareMyMemo 里已有对应的文档：先读那篇文档最新全文，只合并更新变化的部分，保留其他章节，并明确告诉我“文档改动需要去「变更」页点接受才生效”；\n   - 如果没有对应文档、内容又确实多到值得单独成篇：不要假装已经建好，请把整理好的完整全文放在代码框里发给我，并用大白话一步步教我在「文档」页粘贴新建。如果精简一下就能放进交接卡或普通记忆，优先精简写入，别乱建新文档。\n\n密码、验证码不要写。全部处理完后，请分三类告诉我结果：① 已经直接生效的；② 还在等我点确认、需要去「变更」页点的；③ 需要我手动粘贴新建文档的（附完整全文和步骤）。没生效的别跟我说“已经存好了”。",
          again:
            "你只是在我们这个聊天里总结了，别的 AI 是看不到的。请按刚才的判断实际写进 ShareMyMemo（该更新交接卡的更新，该存的偏好单独存），写完再逐项告诉我哪些已生效、哪些还要我配合。",
          expect:
            "大部分时候它会说“交接卡已更新生效”——你什么都不用做，直接去下一个 AI 发「入场接班」。如果它说还有修改等你确认：打开「变更」页点「接受」再走；如果它给了你一大段文档全文：照步骤在「文档」页粘贴保存一次，然后回它一句“文档已建好，你确认能读到我们就走”。",
        },
        {
          id: "join",
          title: "入场接班：刚到新 AI，让它先看交接本再动手",
          when: "打开一个新 AI，准备让它接着干【项目名】时发的第一段话。",
          prompt:
            "我刚从另一个 AI 那边过来接着做【项目名】。请先去 ShareMyMemo 搜“【项目名】交接卡”和【项目名】相关的最新记忆，认真读一下最新内容，不要用你自己的猜测代替。\n\n先用大白话跟我核对四件事：\n1. 之前定好的方向和理由是什么；\n2. 已经做完了哪些事；\n3. 最近有没有别的 AI 改过结论或进度；\n4. 现在最应该先接着做哪一步。\n\n在我回复确认之前，先别急着改文件或推翻重做。如果 ShareMyMemo 里搜不到交接记录，请直接告诉我“没找到”，不要编。",
          again:
            "先停一下。你刚才说的进度是从 ShareMyMemo 里读到的，还是你自己猜的？请先实际读取“【项目名】交接卡”最新内容，把和我旧印象不一样的地方列给我，确认后再继续。",
          expect: "它先复述“已完成 / 已决定 / 下一步 / 风险点”，最后问你“理解得对不对，是否现在开始第 X 步”。你扫一眼觉得对，回一句“对，接着做第 X 步”就行。",
        },
        {
          id: "back",
          title: "回到原来的 AI：防止它拿“两小时前的老印象”接着做",
          when: "你之前在原来的 AI 里干过，中间去了别的 AI，现在又回到原来那个聊天窗口继续。最容易出错的场景，务必发这段。",
          prompt:
            "我刚离开你去别的 AI 那边做了一阵子【项目名】，所以你在当前聊天里记得的进度已经过时了。请不要按我们之前聊的内容直接往下做。\n\n请先重新去 ShareMyMemo 读取“【项目名】交接卡”和【项目名】的最新记忆，跟你聊天里原本记住的版本对一下，告诉我：\n1. 别的 AI 新增或改掉了哪些结论和进度；\n2. 哪些文件或方案被动过；\n3. 按最新进度，我们现在应该先做什么。\n\n先跟我核对清楚这些变化，等我确认了再动手。",
          again:
            "你记得的“刚才”是我离开之前的进度。我中间在其他 AI 上已经推进过了，请以你刚刚从 ShareMyMemo 重新读到的最新交接卡为准，把最新记录里写的内容念给我听。",
          expect: "它列出“你走后发生的几处变化”，而不是原封不动重复你们两小时前的话题。",
        },
        {
          id: "helper",
          title: "中途拉其他 AI 帮个小忙，再回到主线接着干",
          when: "临时拉另一个 AI 查资料、改张图、写段文案，做完要把结果带回主线。重点是让帮忙的 AI 只补自己那一块，别把整张交接卡冲掉。",
          prompt:
            "请你帮忙处理【项目名】里的一个具体小问题：【你要它帮的忙】。\n\n做完以后，如果结果会影响整个项目的后续推进，请把结论写进 ShareMyMemo：先搜并读一下现有的“【项目名】交接卡”，在原来那条的基础上，只把属于你的这部分进展补充或更新进去，保留其他所有部分原样（比如标明“【子任务名】部分本次处理结果：……”）。不要另起一堆零散记录，也不要删掉别人写的进度。写完告诉我是否真的已存进去生效了。",
          again:
            "交接卡里没看到刚才那部分的更新。请先用【子任务关键词】在 ShareMyMemo 里单独搜一下，看是不是写成了单独一条没放进交接卡；如果确实没存上，请直说，把刚才确认的结论直接补进交接卡。",
          expect: "帮忙的 AI 会把结果补进交接卡。带着结果回主线 AI 时发：“我刚刚让另一个 AI 帮忙处理了【子任务】，结果应该已经写进 ShareMyMemo 了。请先重新读一下‘【项目名】交接卡’的最新内容，告诉我那部分做完了没有、得出了什么结论、有没有改动原来的计划，然后我们接着主线继续做【主线下一步】。”",
        },
        {
          id: "parallel",
          title: "好几个 AI 同时在干同一个项目，怕互相覆盖",
          when: "你让一个 AI 写方案，同时让另一个 AI 整理数据，两边都要往同一张交接卡里写东西。",
          prompt:
            "这个项目接下来会有好几个 AI 同时帮忙，你每次准备更新 ShareMyMemo 里的“【项目名】交接卡”之前，都必须重新读取一次它现在的最新内容，把别的 AI 刚写进去的进展保留下来，只改你负责的那一小部分。千万不要拿你几分钟前记住的旧版本直接整段覆盖。\n\n如果发现别的 AI 写的新结论和我们刚才定的不一样，先停下来把冲突的两句话一起给我看，让我来决定用哪个，不要自己悄悄覆盖。",
          expect: "它答应先读最新版再改；遇到冲突时会把两条矛盾结论摆出来问你，而不是直接动手改。",
        },
        {
          id: "tidy",
          title: "项目做了一大段，把交接卡收拾清爽",
          when: "交接卡越攒越长、全是过时的中间过程，AI 读起来开始抓不住重点。",
          prompt:
            "【项目名】刚完成一个阶段。请读一下 ShareMyMemo 里的“【项目名】交接卡”，帮我把它整理清爽：\n1. 已经完成且以后不用再跟踪的琐碎过程，合并压缩成一两句总结；\n2. 已经作废的旧方案、旧计划删掉，只保留最终生效的结论；\n3. 把“下一步”更新成下一阶段真正要做的前三件事；\n4. 我定过的长期要求保留，不要删。\n\n改完先告诉我你删掉了哪些过时内容、精简成了什么样，并确认保存后已经生效。",
          expect: "它告诉你删了什么、精简成了什么样，并确认已经保存生效。",
        },
      ],
    },
    {
      id: "daily",
      title: "随手查、随手记、改错",
      hint: "不交接时也能用。",
      items: [
        {
          id: "start",
          title: "新开聊天，让 AI 先知道“我是谁、我喜欢什么风格”",
          when: "新开一个对话、正式开始干活之前。",
          prompt:
            "开始干活前，请先读一下 ShareMyMemo 里关于我的协作偏好、工作背景和正在推进的事情，然后简单跟我说说：你觉得我喜欢什么样的回答风格、现在最关心哪几件事。如果记忆库里还没记这些，直说没有就好，以后我们慢慢补。",
          expect: "它用几句话说出你的偏好和当前关心的事，或者说记忆库里还没有这些记录。",
        },
        {
          id: "ask",
          title: "忘了之前怎么定的，直接问",
          when: "记得定过某件事，但细节想不起来了。",
          prompt:
            "我有点忘了【项目名】之前是怎么定的，请去 ShareMyMemo 搜一下相关记录，把和【具体问题】有关的结论、原因和大致记录时间列给我。注意区分哪些是已经拍板的结论、哪些只是当时的备选想法。",
          again:
            "请别只凭印象说没有。换个关键词再搜一遍，比如只搜【核心人名 / 产品名 / 更短的词】，也不要限定在某个分类里找。还是搜不到的话，直接告诉我“确实没搜到”。",
          expect: "它列出结论、原因和大致时间，并区分最终决定与当时的备选。",
        },
        {
          id: "decide",
          title: "刚拍板了一个决定，让它记牢靠",
          when: "刚定下一个决定，希望以后所有 AI 都按这个来。",
          prompt:
            "请帮我在 ShareMyMemo 里记下这个刚定下来的决定：关于【项目名】，我们正式决定【具体决定】，原因是【为什么这样定】。放在哪个分类、是写进项目交接卡还是单独记一条，你自己判断选最合适的。写之前先搜一下有没有相关的旧决定：如果旧决定已经被这个推翻了，请更新那条旧记录，不要新旧两条一起留着打架。存完告诉我结果是直接生效了还是需要我确认。",
          expect: "它先搜旧决定，再写入或更新，并告诉你是否直接生效。",
        },
        {
          id: "habit",
          title: "记一条我的长期习惯、规矩或禁忌",
          when: "有一条希望所有 AI 以后都遵守的长期偏好。",
          prompt:
            "请把下面这条我的长期习惯记进 ShareMyMemo，以后给我回答或做东西都按这个来：【比如：给我的方案先讲结论再讲理由；不要用复杂术语；改文件前先备份】。具体放在哪个分类由你判断（这类偏好一般放“如何与我协作”）。先搜一下有没有类似或相反的旧偏好，有冲突的话先告诉我再合并，不要重复记好几条。",
          expect: "它先查重、再存成一条干净的偏好，并告诉你是否生效。",
        },
        {
          id: "fix",
          title: "之前记错或过时了，要改它",
          when: "发现一条旧结论不对或已经过时。",
          prompt:
            "ShareMyMemo 里关于【旧结论的关键词】的记录现在不对了（或过时的）。请先把它搜出来，看看它是一条单独的记忆还是写在哪篇文档里，把原文读给我看一眼确认：\n- 如果是单独一条记忆：把整条更新成这个准确的新版本，其他仍有效的部分保留：【完整的新结论，不看聊天记录也能看懂】。\n- 如果是在某篇文档里：先读那篇文档的最新全文，只改相关的段落，其他部分不动，再提交文档更新，并提醒我是否需要去「变更」页点“接受”。\n改完确认一下：现在别的 AI 去读，读到的是不是已经是新版本了？",
          tip: "更稳的做法：先只发前半句让它把原文找出来给你看，你核对完再回“对，就是这条，改成……”。已归档的记忆可以在「记忆」页彻底删除：点第一下变成“确认彻底删除”，3 秒内再点一次才删掉，不可恢复。",
          expect: "它先给你看原文，再更新，并说明是直接生效还是要去「变更」页点接受。",
        },
        {
          id: "archive",
          title: "某条以后用不上了，让它收起来（归档）",
          when: "旧项目、旧习惯已经作废，但历史想留底。",
          prompt:
            "ShareMyMemo 里那条关于【已经作废的事 / 旧项目 / 旧习惯】的记忆已经不再适用了。请先搜出来给我确认是哪条，确认后把它归档收起来（意思是以后日常工作和搜索时不再把它当有效结论拿出来用，但历史记录里还留底可查）。不要顺手处理别的相似记录。",
          expect: "它先给你确认是哪条，确认后只归档这一条，不动相似的记录。",
        },
        {
          id: "lazy",
          title: "懒人一键存：“这段你看着办”",
          when: "聊完一大段，懒得自己拆“哪句是偏好、哪句是进度、哪段该进文档”。",
          prompt:
            "请把我们刚才聊的【或者：【指定某一段内容】】收进 ShareMyMemo。存不存、存成一条记忆还是放进文档、放在哪个分类，全由你自己判断，不用问我：\n\n1. 先把纯闲聊、临时试探、一次性的废话过滤掉，别什么都往里记；密码和验证码绝不写。\n2. 筛选出值得长期保留的内容后分类存放：\n   - 项目进展、拍板的决定和理由、下一步：更新到“【项目名】交接卡”（没有就建），保持精简；\n   - 我的长期偏好、协作禁忌：单独存到合适分类（如“如何与我协作”），先查重合并；\n   - 成体系、较长的背景或方案资料：已有对应文档就读取最新全文后合并更新，并提醒我文档改动需要去「变更」页点“接受”；确实需要新建一篇新文档的，不要假装已建好，把完整全文放代码框给我，并一步步教我如何在「文档」页粘贴保存。\n3. 最后按“已直接生效 / 等你去变更页确认 / 需要你手动粘贴新建”三类向我汇报结果。如果只是重复内容，直接说“已经有了，没重复存”。",
          again:
            "先别写入。把你判断要存的内容先列个清单给我看：每条准备写成什么样、放在哪个分类（或哪篇文档），我勾选确认了你再按上面的规则存。",
          expect: "它把内容分流成交接卡、偏好、文档三类，并按三类结果向你汇报。",
        },
        {
          id: "quiet",
          title: "临时试个小想法，不想污染记忆本",
          when: "头脑风暴或试探性讨论，不想被以后当成正式决定。",
          prompt:
            "接下来我们头脑风暴随便聊聊【某个还不成熟的想法】，这些只是临时探讨，不要写进 ShareMyMemo。除非我明确跟你说“把这条记下来”，否则一次都别往记忆库里写。",
          expect: "它只聊不记；只有你明确说“记下来”时才写。",
        },
      ],
    },
    {
      id: "docs",
      title: "文档配合",
      hint: "两条规则：AI 只能改已有文档不能凭空新建；每次改文档都要你去「变更」页点「接受」才生效。",
      items: [
        {
          id: "background",
          title: "主动让 AI 整理一份《项目背景说明书》",
          when: "项目刚启动，背景资料、整体方案很厚，想整理成一篇固定的说明书放在「文档」里供以后所有 AI 查。",
          prompt:
            "请为【项目名】整理一份完整的《【项目名】背景说明书》全文（用带标题和清单的清晰排版），包括：项目背景与目标、核心方案与边界（什么不做）、已拍板的关键规则与禁忌、重要文件与资料位置说明、给接手 AI 的阅读指引。当前实时进度和下一步不要写太多细节在这里面（那些放在项目交接卡记忆里），说明书只放相对稳定、长期有效的内容。\n\n请把完整全文放在代码框里发给我，暂时不要写入记忆库，也不要写密码或敏感账号。写完后用大白话告诉我：我去「文档」页新建时，标题该填什么。",
          expect: "它把全文放代码框给你并建议标题。你在「文档」页新建一篇、粘贴保存一次，之后 AI 就能自己更新它了。",
        },
        {
          id: "docnew",
          title: "新建文档后：让它确认能读到",
          when: "你刚按 AI 给的全文在「文档」页新建并保存了一篇文档。",
          prompt:
            "我已经在 ShareMyMemo 的文档页新建并保存了你给的这篇文档。请你现在实际搜索并读取一遍，确认你能读到这篇文档，然后告诉我可以走了吗？",
          expect: "它实际读一遍并确认能读到。如果它说找不到，检查标题是否粘对了。",
        },
        {
          id: "docedit",
          title: "只想改文档里的一小段，其他别动",
          when: "长文档整体没问题，只有某一段需要更新。",
          prompt:
            "请更新 ShareMyMemo 里的文档《【项目名】背景说明书》（如果名字不完全一样请先搜索找到那篇文档）：先读取它现在的完整原文，只修改【比如“预算范围”那一段 / 某个具体规则】，改成：【你的新要求】。其他所有章节和清单都不要删改。提交整篇更新后告诉我：是否需要我现在去「变更」页点“接受”才生效？如果是，提醒我在换下一个 AI 之前先点完。",
          tip: "AI 说“修改已提交”不等于生效：去「变更」页找到「待审查」里的这条文档修改，看一眼改动、点「接受」，下一个 AI 读到的才是新版。",
          expect: "它提交整篇更新，并提醒你去「变更」页点「接受」后再换下一个 AI。",
        },
      ],
    },
    {
      id: "rescue",
      title: "追问急救",
      hint: "AI 的回答让你不放心时，对照它的表现复制对应这句。",
      items: [
        {
          id: "justsay",
          title: "它只说“好的，记住了”",
          when: "你不确定它到底存没存。",
          prompt:
            "别只口头答应。你是真的写进 ShareMyMemo 记忆库了，还是只在这个聊天里记住了？请现在实际写进 ShareMyMemo，确认其他 AI 能搜到，如果需要我点确认的话直接说。",
          expect: "它实际调用记忆工具写入，然后告诉你哪些已生效、哪些还要你确认。",
        },
        {
          id: "notlive",
          title: "说“已提交”，但你不确定生效没有",
          when: "它说改动已提交，你正准备换去另一个 AI。",
          prompt:
            "“已提交”和“已生效”是两回事。请用大白话告诉我：这条改动现在是对外可见的最新版，还是躺在「变更」页等我点接受？如果需要我点，明确告诉我一声。",
          expect: "它明确回答“已生效，别的 AI 现在能搜到”或“还在「变更」页等你点接受”。",
        },
        {
          id: "nosearch",
          title: "说“没找到”，你怀疑它根本没认真搜",
          when: "你确信之前存过相关内容。",
          prompt:
            "你是刚刚真的去 ShareMyMemo 搜索过了吗？请现在换个更短的关键词（比如只搜【关键词】）实际再搜一遍。还是没搜到就直说，不要猜。",
          expect: "它换短关键词重新搜索，并报告真实结果。",
        },
        {
          id: "cantconnect",
          title: "说“连不上记忆库 / 读取失败”",
          when: "AI 报错说连不上 ShareMyMemo。",
          prompt:
            "请用大白话告诉我到底是哪种情况：是 ShareMyMemo 软件本身报错或没响应、是当前这个聊天没挂上记忆功能、还是网络/权限问题？如果是报错，请把错误原话贴给我，不要自己想办法绕过它去翻我电脑里的本地文件。",
          expect: "它用大白话说清原因。你再去 ShareMyMemo 的「连接器」页看这个应用是否已连接、有没有最近活跃时间。",
        },
        {
          id: "showme",
          title: "它想改内容，却没给你看原文",
          when: "你不确定这次改动是否合适。",
          prompt:
            "先别提交。把你准备写进 ShareMyMemo 的完整内容原样发给我看一眼（如果是改旧的，把旧原文和新内容前后对照着列出来），我确认了你再写。",
          expect: "它把准备写入的完整内容（修改的话给新旧对照）先发给你看。",
        },
        {
          id: "password",
          title: "它准备把密码、验证码也顺手记进去",
          when: "对话里出现了敏感信息。",
          prompt:
            "停下，密码、验证码、密钥、银行卡信息一律不要写进 ShareMyMemo。把这几项删掉，只整理不含密码的正常工作结论。",
          expect: "它删掉敏感内容，只保留正常的工作结论。",
        },
        {
          id: "crosscheck",
          title: "你怀疑它记错了，想知道别的 AI 刚改了什么",
          when: "两个 AI 说的最新状态对不上。",
          prompt:
            "不用管是谁提交的，请直接搜索并读取现在 ShareMyMemo 里【项目名】相关的最新生效内容，告诉我现在最新的结论是什么。",
          expect: "它读取最新生效内容并告诉你现在的结论。",
        },
      ],
    },
  ],
  rules: {
    title: "把“规矩”贴进 AI 的自定义指令（贴一次长期管用）",
    hint: "贴进你常用 AI 的「个人偏好 / 自定义指令 / 项目规则」设置里。贴好以后，日常交接只要发下面的短口令就够了。",
    text:
      "当任务涉及我的背景偏好、历史决策或正在做的项目时，请使用当前会话已连接的 ShareMyMemo（SMM）。你每次准备写入内容前，先自己判断该存成什么、放在哪个分类，不要让我替你做技术分类，并严格遵守以下规则：\n\n一、自动分流判断（先搜索查重，再决定写哪）：\n1. 项目实时进度、拍板的决定和原因、当前卡点、下一步：优先写普通记忆（项目相关的放“项目”分类）。如果已有“【项目名】交接卡”，先读最新原文再合并更新同一张卡，保留还没做完的旧事项，不重复新建零散小条。单条记忆保持精简、脱离当前聊天也能看懂，太长就提炼重点，不要硬塞超长内容。\n2. 我的长期偏好、回答风格、协作禁忌：单独存到合适的分类（一般放“如何与我协作”），先查重合并，不要混进项目交接卡里。\n3. 成体系、较长的背景资料、完整方案或规范清单：\n   - 如果 SMM 已有对应的文档：先读取最新全文，只合并改动部分并保留其他章节，提交整篇更新，然后明确提醒我“需要去「变更」页点接受才生效”。\n   - 如果判断需要新建一篇新文档：注意你不能通过工具新建文档，绝不能假称已建好！请把完整全文放在代码框里给我，并一步步教我在 SMM「文档」页粘贴新建；等我回复建好了，你再去搜索读一遍确认。内容精简后就能放进记忆的，优先精简写记忆，别滥建文档。\n\n二、读取与安全：\n4. 开始涉及项目背景或交接的任务前，先实际搜索/读取 SMM 最新记录（有交接卡就读交接卡，有相关说明书文档也一并读），不要凭聊天里的旧印象猜测；搜不到就直说，不要编。\n5. 不把密码、密钥、验证码、银行卡信息写进 SMM；我明确说“这段别记”时绝不写入。\n\n三、汇报口径（说人话、说实话）：\n6. 每次写入后逐项告诉我结果属于哪一类：① 已经直接生效、别的 AI 现在能读到；② 已提交但还需要我去「变更」页点“接受”（没说生效就是没说生效）；③ 需要我手动粘贴新建文档（附全文和步骤）；④ 已有重复内容未写入；⑤ 读取或写入报错（附错误原话）。不要嘴上说“记住了”却没实际调用工具。",
  },
  shortcuts: {
    title: "贴好规矩后，日常只发这几句短口令",
    hint: "前提：上面的规矩已经贴进这个 AI 的自定义指令。",
    items: [
      {
        label: "走之前发（交班）",
        text: "按规矩给【项目名】交个班：存记忆还是文档、放哪个分类你自己判断处理，最后告诉我哪些已生效、哪些需要我配合。",
      },
      {
        label: "到新 AI 发（接班）",
        text: "按规矩从 SMM 读取“【项目名】交接卡”和相关最新资料（有相关项目说明书文档也一起读），先复述进度和下一步，我确认了再动手。",
      },
      {
        label: "回原来的 AI 发（防老印象）",
        text: "我中间在别的 AI 做过【项目名】了。你聊天里的进度已过时，按规矩重新去读 SMM 最新交接卡和相关资料，先说清哪里变了再继续。",
      },
      {
        label: "随手存一段内容",
        text: "把刚才这段重点按规矩存进 SMM，存成记忆还是写进文档你自己判断，按规矩汇报结果。",
      },
    ],
  },
};

export const PLAYBOOK: Record<Lang, Playbook> = { en, "zh-CN": zhCN };
