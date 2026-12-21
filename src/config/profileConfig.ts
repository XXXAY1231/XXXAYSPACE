import type { ProfileConfig } from "@/types/config";
import { withUserConfig } from "../utils/config-overlay.ts";

export const profileConfig: ProfileConfig = withUserConfig("profile", {
    avatar: "/assets/personal/avatar.jpg",
    name: "XXXAY",
    bio: "NJU · AI Agent · 研究与开发",
    links: [
        { name: "GitHub", icon: "fa7-brands:github", url: "https://github.com/XXXAY1231" },
        { name: "Bilibili", icon: "fa7-brands:bilibili", url: "https://space.bilibili.com/521943217?spm_id_from=333.1007.0.0" },
    ],
});
