import type I18nKey from "../i18n/i18nKey.ts";

export const siteSections = {
  garden: {
    title: "garden" as I18nKey.garden, description: "科研随笔、论文阅读、技术与课程知识。",
    icon: "material-symbols:auto-stories-outline-rounded",
    categories: [
      { key:"research", label:"科研随笔", icon:"material-symbols:science-outline-rounded" },
      { key:"papers", label:"论文阅读", icon:"material-symbols:article-outline-rounded" },
      { key:"technology", label:"技术知识", icon:"material-symbols:code-rounded" },
      { key:"courses", label:"课程知识", icon:"material-symbols:school-outline-rounded" },
    ],
  },
  life: {
    title: "life" as I18nKey.life, description: "生活随笔、日常瞬间与阶段复盘。",
    icon: "material-symbols:photo-library-outline-rounded",
    categories: [
      { key:"essays",label:"生活随笔",icon:"material-symbols:edit-note-rounded" },
      { key:"moments",label:"生活动态",icon:"material-symbols:auto-awesome-outline-rounded" },
      { key:"reviews",label:"年度复盘",icon:"material-symbols:calendar-month-outline-rounded" },
    ],
  },
  love: {
    title: "love" as I18nKey.love, description: "相册、随笔、纪念日与日常小事的公开记录。",
    icon: "material-symbols:favorite-outline-rounded",
    categories: [
      { key:"journal",label:"恋爱随笔",icon:"material-symbols:edit-note-rounded" },
      { key:"moments",label:"恋爱动态",icon:"material-symbols:auto-awesome-outline-rounded" },
      { key:"anniversaries",label:"纪念日",icon:"material-symbols:calendar-month-outline-rounded" },
      { key:"albums",label:"相册",icon:"material-symbols:photo-library-outline-rounded" },
    ],
  },
  media: {
    title: "media" as I18nKey.media, description: "电影、剧集、动画与游戏体验的图文分享。",
    icon:"material-symbols:movie-outline-rounded",
    categories: [
      { key:"films",label:"电影",icon:"material-symbols:movie-outline-rounded" },
      { key:"series",label:"剧集",icon:"material-symbols:live-tv-outline-rounded" },
      { key:"anime",label:"动画",icon:"material-symbols:animation-rounded" },
      { key:"games",label:"游戏体验",icon:"material-symbols:sports-esports-outline-rounded" },
    ],
  },
} as const;
export type SectionKey = keyof typeof siteSections;
export const researchInterests = ["LLM Agent", "Medical AI", "Embodied AI", "Multimodal Reasoning"] as const;
export const homeIntroduction = { title: "进行中的主线任务：找自己", description:"南京大学 · AI Agent · 研究与开发" };
