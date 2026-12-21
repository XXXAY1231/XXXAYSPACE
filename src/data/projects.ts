import type { ProjectItem } from "@/types/projectsConfig";

export const projectsData: ProjectItem[] = [
    {
        key: "icd-agent", title: "ICD 自动编码研究", category: "research", phase: "building", featured: true,
        summary: "面向临床文本的自动编码与证据追溯研究。",
        technologies: ["LLM Agent", "ICD", "RAG"],
        icon: "material-symbols:medical-information-outline-rounded", year: "2026",
        detail: "/projects/icd-agent/",
        overview: "探索如何将编码知识、临床文本证据与智能体推理结合，支持医学编码任务。项目详情与研究成果将在确认可公开范围后补充。",
    },
    {
        key: "xxxayspace", title: "XXXAYSPACE", category: "development", phase: "building", featured: true,
        summary: "个人作品集、知识花园与生活记录的统一网站。",
        technologies: ["Astro", "Svelte", "TypeScript", "Shirone"],
        repository: "https://github.com/XXXAY1231/XXXAYSPACE",
        icon: "material-symbols:deployed-code-outline-rounded", year: "2026",
        detail: "/projects/xxxayspace/",
        overview: "基于开源 Shirone 主题重构，保留 Material 3 Expressive、文章渲染与全文检索能力，逐步建立公开作品集及知识管理体系。",
    },
    {
        key: "gomoku", title: "五子棋", category: "development", phase: "shipped", featured: true,
        summary: "经典五子棋的程序设计与规则实现。",
        technologies: ["Web", "Gomoku"],
        repository: "https://github.com/XXXAY1231/skill-gomoku-web",
        icon: "material-symbols:grid-on-rounded",
        detail: "/projects/gomoku/",
        overview: "围绕五子棋的棋盘状态、落子、回合与胜负判定展开的个人开发项目。源码见 GitHub 仓库。",
    },
    {
        key: "autobattler", title: "自走棋 · 奶农 vs 奶龙", category: "development", phase: "shipped", featured: true,
        repository: "https://github.com/XXXAY1231/Nainong_vs_Nailong",
        summary: "基于 C++ 与 Qt 的单人 PvE 自走棋，支持阵容搭配、装备与自动战斗。",
        technologies: ["C++17", "Qt 6", "CMake"],
        icon: "material-symbols:sports-esports-outline-rounded",
        detail: "/projects/autobattler/",
        overview: "在准备阶段购买英雄、布阵、搭配羁绊和装备；在战斗阶段自动索敌、移动、攻击和释放技能，结算后获取奖励并推进回合。项目实现了难度模式、商店、英雄升星、装备合成、存读档及音效等功能。",
    },
];
export function getProjectsList(): ProjectItem[] { return projectsData; }
