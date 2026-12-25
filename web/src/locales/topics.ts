// Modified by ShareMyMemo (2026): new module: display-layer zh mapping for the default groups and topics.
// Default taxonomy display mapping (display-layer only; never rewrites user files on disk).
export const GROUPS_ZH: Record<string, { en: string; zh: string }> = {
  "who": {
    "en": "Who I am",
    "zh": "关于我"
  },
  "doing": {
    "en": "What I'm doing",
    "zh": "我在做的事"
  },
  "ways": {
    "en": "How I work",
    "zh": "协作方式"
  },
  "world": {
    "en": "My world",
    "zh": "我的世界"
  },
  "private": {
    "en": "Private",
    "zh": "私密"
  },
  "imported": {
    "en": "Imported",
    "zh": "已导入"
  }
};

export const TOPICS_ZH: Record<string, { en: string; zh: string; enDesc: string; zhDesc: string }> = {
  "identity": {
    "en": "Identity",
    "zh": "身份",
    "enDesc": "Name, how to address me, age, location, languages, time zone",
    "zhDesc": "姓名、称呼、年龄、所在地、语言、时区"
  },
  "history": {
    "en": "Background",
    "zh": "背景经历",
    "enDesc": "Education, career history, major life events",
    "zhDesc": "教育经历、职业履历、重要人生事件"
  },
  "values": {
    "en": "Values",
    "zh": "价值观",
    "enDesc": "Principles, beliefs, what I care about, what I won't accept",
    "zhDesc": "原则、信念、看重的事物、底线与不能接受的事"
  },
  "work": {
    "en": "Work",
    "zh": "工作",
    "enDesc": "Role, company, team, responsibilities, industry",
    "zhDesc": "职位角色、公司、团队、职责范围、所在行业"
  },
  "projects": {
    "en": "Projects",
    "zh": "项目",
    "enDesc": "Things I'm actively working on",
    "zhDesc": "正在推进的事情和项目"
  },
  "goals": {
    "en": "Goals",
    "zh": "目标",
    "enDesc": "Short- and long-term goals and plans",
    "zhDesc": "短期与长期目标、计划打算"
  },
  "learning": {
    "en": "Learning",
    "zh": "学习",
    "enDesc": "What I'm learning or want to learn, and how I learn best",
    "zhDesc": "正在学或想学的内容，以及适合我的学习方式"
  },
  "how-to-work-with-me": {
    "en": "How to work with me",
    "zh": "如何与我协作",
    "enDesc": "Answer style, language, format, things to avoid — instructions for AI",
    "zhDesc": "回答风格、语言、格式偏好与禁忌——给 AI 的指令"
  },
  "tools": {
    "en": "Tools and setup",
    "zh": "工具与设备",
    "enDesc": "Devices, OS, editors, tech stack, everyday software",
    "zhDesc": "设备、操作系统、编辑器、技术栈、常用软件"
  },
  "interests": {
    "en": "Interests and taste",
    "zh": "兴趣与品味",
    "enDesc": "Books, film, music, food, sports, hobbies, taste",
    "zhDesc": "书籍、影视、音乐、美食、运动、爱好与审美"
  },
  "people": {
    "en": "People",
    "zh": "亲友关系",
    "enDesc": "Family, friends, colleagues, pets, and how I relate to them",
    "zhDesc": "家人、朋友、同事、宠物，以及我与他们的关系"
  },
  "lifestyle": {
    "en": "Lifestyle",
    "zh": "生活作息",
    "enDesc": "Routine, home, eating habits, getting around, daily schedule",
    "zhDesc": "日常作息、居住情况、饮食习惯、通勤出行、时间安排"
  },
  "health": {
    "en": "Health",
    "zh": "健康",
    "enDesc": "Medical history, medication, dietary restrictions, fitness",
    "zhDesc": "病史、用药情况、饮食禁忌、运动健身"
  },
  "finance": {
    "en": "Finance",
    "zh": "财务",
    "enDesc": "Income, assets, budget, insurance",
    "zhDesc": "收入、资产、预算开销、保险"
  }
};
