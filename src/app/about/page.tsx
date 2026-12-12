import type { Metadata } from "next";
import { BookOpen, Code2, Crosshair, Terminal } from "lucide-react";
import { withBasePath } from "@/lib/asset-path";
import { getSiteProfile } from "@/lib/profile";

export const metadata: Metadata = {
  title: "关于",
  description: "关于本站与作者。",
};

const roadmap = [
  {
    icon: Terminal,
    title: "工具链",
    text: "x64dbg、Ghidra、PE-bear、Process Monitor 等常用工具的配置与用法。",
  },
  {
    icon: Code2,
    title: "基础能力",
    text: "汇编、C/C++ 逆向对应关系、调用约定、PE/ELF 结构与内存模型。",
  },
  {
    icon: Crosshair,
    title: "实战练习",
    text: "CrackMe、CTF 逆向题、恶意样本分析的 Writeup 与复盘。",
  },
  {
    icon: BookOpen,
    title: "输出倒逼输入",
    text: "把每个知识点写成可复现的文章，留下自己的成长轨迹。",
  },
];

export default function AboutPage() {
  const profile = getSiteProfile();

  return (
    <>
      <section className="page-heading profile-heading">
        <img
          className="profile-avatar"
          src={withBasePath(profile.avatar)}
          alt={`${profile.nickname} 的头像`}
        />
        <div className="profile-info">
          <p className="eyebrow">About</p>
          <h1>{profile.nickname}</h1>
          <p>{profile.bio}</p>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>学习路线</h2>
        </div>
        <div className="post-grid">
          {roadmap.map((item) => {
            const Icon = item.icon;
            return (
              <div className="post-card" key={item.title}>
                <Icon size={22} color="var(--accent)" aria-hidden="true" />
                <h2 className="post-card-title">{item.title}</h2>
                <p className="post-card-description">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>原则</h2>
        </div>
        <div className="post-card">
          <p className="post-card-description">
            不搬运二手资料，不堆砌名词。每篇文章尽量包含可执行命令、可观察现象和下一步练习建议。
            当前版本先把内容和检索做好，评论、搜索和 RSS 之后再逐步加入。
          </p>
        </div>
      </section>
    </>
  );
}
