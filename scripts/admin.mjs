import { execFile } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { promisify } from "node:util";

const require = createRequire(import.meta.url);
const matter = require("gray-matter");
const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const HOST = "127.0.0.1";
const PORT = Number(process.env.ADMIN_PORT ?? 4000);
const shouldPublish = process.env.ADMIN_NO_PUBLISH !== "1";

const CONTENT_DIR = path.join(ROOT, "content");
const POSTS_DIR = path.join(CONTENT_DIR, "posts");
const CATEGORIES_FILE = path.join(CONTENT_DIR, "categories.json");
const TAGS_FILE = path.join(CONTENT_DIR, "tags.json");
const BADGES_FILE = path.join(CONTENT_DIR, "badges.json");
const TIMELINE_FILE = path.join(CONTENT_DIR, "timeline.json");
const PROFILE_FILE = path.join(CONTENT_DIR, "profile.md");
const IMAGE_SOURCES_FILE = path.join(CONTENT_DIR, "image-sources.json");
const DEFAULT_IMAGE_SOURCE = "C:\\Users\\28970\\Documents\\Obsidian Vault";

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function readImageSources() {
  const sources = readJson(IMAGE_SOURCES_FILE, [DEFAULT_IMAGE_SOURCE]);
  return Array.isArray(sources)
    ? sources.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim())
    : [DEFAULT_IMAGE_SOURCE];
}

function writeImageSources(sources) {
  writeJson(IMAGE_SOURCES_FILE, sources);
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function dateToString(value) {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return typeof value === "string" ? value : String(value ?? "");
}

function slugify(value) {
  const ascii = String(value)
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return ascii || `tag-${Date.now().toString(36)}`;
}

function readPosts() {
  if (!fs.existsSync(POSTS_DIR)) {
    return [];
  }

  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const slug = file.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
      const { data } = matter(raw);
      return {
        slug,
        title: data.title ?? slug,
        description: data.description ?? "",
        date: dateToString(data.date),
        category: data.category ?? "未分类",
        badge: data.badge ?? "",
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

function readTagState() {
  const posts = readPosts();
  const registry = readJson(TAGS_FILE, []);
  const counts = new Map();
  const names = new Set();

  for (const item of registry) {
    if (item && typeof item.name === "string") {
      names.add(item.name);
    }
  }
  for (const post of posts) {
    for (const tag of post.tags) {
      names.add(tag);
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(names)
    .map((name) => {
      const item = registry.find((entry) => entry.name === name);
      return {
        name,
        slug: item?.slug ?? slugify(name),
        count: counts.get(name) ?? 0,
      };
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function readBadges() {
  const badges = readJson(BADGES_FILE, ["AI示例"]);
  return Array.isArray(badges) ? badges.filter((item) => typeof item === "string").map(String) : ["AI示例"];
}

function addBadge(name) {
  const badge = String(name ?? "").trim();
  if (!badge) {
    throw new Error("标记不能为空");
  }
  const badges = readBadges();
  if (badges.includes(badge)) {
    throw new Error("标记已存在");
  }
  writeJson(BADGES_FILE, [...badges, badge]);
}

function readState() {
  const profileRaw = fs.readFileSync(PROFILE_FILE, "utf8");
  const profile = matter(profileRaw);
  return {
    posts: readPosts(),
    tags: readTagState(),
    categories: readJson(CATEGORIES_FILE, []),
    timeline: readJson(TIMELINE_FILE, []),
    imageSources: readImageSources(),
    badges: readBadges(),
    profile: {
      nickname: profile.data.nickname ?? "",
      avatar: profile.data.avatar ?? "",
      bio: profile.content.trim(),
    },
  };
}

async function run(cmd, args) {
  try {
    const { stdout, stderr } = await execFileAsync(cmd, args, { cwd: ROOT });
    return { stdout, stderr };
  } catch (error) {
    const wrapped = new Error(error.stderr || error.message);
    wrapped.stdout = error.stdout;
    throw wrapped;
  }
}

async function publish(message) {
  if (!shouldPublish) {
    return { skipped: true };
  }

  await run("git", ["add", "-A"]);
  try {
    await run("git", ["commit", "-m", message]);
  } catch (error) {
    if (!/nothing to commit/i.test(error.message)) {
      throw error;
    }
  }
  await run("git", ["push", "origin", "main"]);
  return { published: true };
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        reject(new Error("请求内容过大"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("JSON 格式错误"));
      }
    });
    req.on("error", reject);
  });
}

async function createPost(input) {
  const date = input.date || new Date().toISOString().slice(0, 10);
  const slug = slugify(input.slug || `${date}-${Date.now().toString(36)}`);
  const tags = Array.isArray(input.tags)
    ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : String(input.tags ?? "")
        .split(/[,，]/)
        .map((tag) => tag.trim())
        .filter(Boolean);

  const data = {
    title: input.title?.trim() || "未命名文章",
    description: input.description?.trim() || "",
    date,
    category: input.category?.trim() || "未分类",
    badge: input.badge?.trim() || "",
    tags,
  };
  const file = path.join(POSTS_DIR, `${slug}.md`);
  if (fs.existsSync(file)) {
    throw new Error("文章短名已存在，请换一个");
  }

  fs.writeFileSync(file, matter.stringify((input.content ?? "").trim(), data), "utf8");
  return slug;
}

function deletePost(slug) {
  const file = path.join(POSTS_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) {
    throw new Error("文章不存在");
  }
  fs.unlinkSync(file);
}

function createTag(name, slug) {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("标签名不能为空");
  }
  const tags = readJson(TAGS_FILE, []);
  if (tags.some((tag) => tag.name === trimmedName)) {
    throw new Error("标签已存在");
  }
  tags.push({ name: trimmedName, slug: slugify(slug || trimmedName) });
  writeJson(TAGS_FILE, tags);
}

function deleteTag(name) {
  const tags = readJson(TAGS_FILE, []);
  writeJson(
    TAGS_FILE,
    tags.filter((tag) => tag.name !== name),
  );

  for (const post of readPosts()) {
    const file = path.join(POSTS_DIR, `${post.slug}.md`);
    const raw = fs.readFileSync(file, "utf8");
    const parsed = matter(raw);
    const nextTags = (Array.isArray(parsed.data.tags) ? parsed.data.tags : []).filter(
      (tag) => String(tag) !== name,
    );
    parsed.data.tags = nextTags;
    fs.writeFileSync(file, matter.stringify(parsed.content, parsed.data), "utf8");
  }
}

function createCategory(input) {
  const categories = readJson(CATEGORIES_FILE, []);
  const name = input.name?.trim();
  if (!name) {
    throw new Error("分类名不能为空");
  }
  if (categories.some((category) => category.name === name)) {
    throw new Error("分类已存在");
  }
  categories.push({
    name,
    slug: slugify(input.slug || name),
    description: input.description?.trim() || "",
  });
  writeJson(CATEGORIES_FILE, categories);
}

function deleteCategory(slug) {
  const categories = readJson(CATEGORIES_FILE, []);
  writeJson(
    CATEGORIES_FILE,
    categories.filter((category) => category.slug !== slug),
  );
}

function addImageSource(source) {
  const folder = String(source ?? "").trim();
  if (!folder) {
    throw new Error("文件夹路径不能为空");
  }
  const sources = readImageSources();
  if (sources.includes(folder)) {
    throw new Error("文件夹已存在");
  }
  writeImageSources([...sources, folder]);
}

function removeImageSource(source) {
  writeImageSources(readImageSources().filter((item) => item !== source));
}

function createTimeline(input) {
  const timeline = readJson(TIMELINE_FILE, []);
  const date = input.date || new Date().toISOString().slice(0, 10);
  timeline.push({
    date,
    title: input.title?.trim() || "未命名节点",
    description: input.description?.trim() || "",
  });
  writeJson(TIMELINE_FILE, timeline);
}

function deleteTimeline(index) {
  const timeline = readJson(TIMELINE_FILE, []);
  if (!timeline[index]) {
    throw new Error("时间线节点不存在");
  }
  timeline.splice(index, 1);
  writeJson(TIMELINE_FILE, timeline);
}

function saveProfile(input) {
  const data = {
    nickname: input.nickname?.trim() || "博主",
    avatar: input.avatar?.trim() || "/images/avatar.jpg",
  };
  fs.writeFileSync(
    PROFILE_FILE,
    matter.stringify((input.bio ?? "").trim(), data),
    "utf8",
  );
}

function saveImage(input) {
  const originalName = path.basename(input.filename ?? `pasted-${Date.now()}.png`);
  const safeName = originalName
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "-");
  if (!/^data:image\/(png|jpe?g|gif|webp);base64,/.test(input.data ?? "")) {
    throw new Error("只支持 png、jpg、gif、webp 图片");
  }

  const base64 = String(input.data).split(",")[1];
  const imagesDir = path.join(ROOT, "public", "images");
  fs.mkdirSync(imagesDir, { recursive: true });
  fs.writeFileSync(path.join(imagesDir, safeName), Buffer.from(base64, "base64"));
  return `/images/${safeName}`;
}

function findImageFile(name) {
  const fileName = path.basename(name);
  for (const sourceDir of readImageSources()) {
    const direct = path.join(sourceDir, fileName);
    if (fs.existsSync(direct)) {
      return direct;
    }

    if (!fs.existsSync(sourceDir)) {
      continue;
    }
    for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        const nested = path.join(sourceDir, entry.name, fileName);
        if (fs.existsSync(nested)) {
          return nested;
        }
      }
    }
  }
  return null;
}

function resolveObsidianImages(markdown) {
  const pattern = /!\[\[([^\]]+)\]\]/g;
  let match;
  let resolved = markdown;
  const missing = [];
  const imagesDir = path.join(ROOT, "public", "images");
  fs.mkdirSync(imagesDir, { recursive: true });

  while ((match = pattern.exec(markdown)) !== null) {
    const sourceName = match[1].trim();
    const sourceFile = findImageFile(sourceName);
    if (!sourceFile) {
      missing.push(sourceName);
      continue;
    }

    const safeName = path
      .basename(sourceFile)
      .replace(/[\\/:*?"<>|]/g, "-")
      .replace(/\s+/g, "-");
    const targetFile = path.join(imagesDir, safeName);
    fs.copyFileSync(sourceFile, targetFile);
    resolved = resolved.replace(match[0], `![${safeName}](/images/${safeName})`);
  }

  return { markdown: resolved, missing };
}

const adminHtml = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>博客内容管理</title>
  <style>
    :root { --bg:#f5f6f8; --surface:#fff; --text:#18202a; --muted:#687385; --border:#d9dee6; --accent:#0f766e; --danger:#b42318; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--bg); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif; line-height:1.6; }
    header { border-bottom:1px solid var(--border); background:var(--surface); }
    .wrap { width:min(960px,calc(100% - 2rem)); margin:0 auto; }
    header .wrap { display:flex; align-items:center; justify-content:space-between; min-height:60px; }
    h1 { font-size:1.15rem; margin:0; }
    nav { display:flex; flex-wrap:wrap; gap:.5rem; padding:.8rem 0; }
    button { font:inherit; cursor:pointer; }
    .tab { padding:.45rem .75rem; border:1px solid var(--border); border-radius:6px; background:var(--surface); color:var(--muted); }
    .tab.active { border-color:var(--accent); color:var(--accent); }
    main { padding:1.2rem 0 3rem; }
    .panel { display:none; }
    .panel.active { display:block; }
    .grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
    .card { padding:1rem; border:1px solid var(--border); border-radius:8px; background:var(--surface); }
    .card h2 { margin:0 0 .75rem; font-size:1rem; }
    label { display:block; margin:.6rem 0 .2rem; color:var(--muted); font-size:.85rem; }
    input, textarea, select { width:100%; padding:.55rem .65rem; border:1px solid var(--border); border-radius:6px; background:#fff; color:var(--text); }
    textarea { min-height:140px; resize:vertical; }
    .actions { display:flex; gap:.5rem; margin-top:.8rem; }
    .primary, .danger { border:0; border-radius:6px; padding:.5rem .8rem; color:#fff; }
    .primary { background:var(--accent); }
    .danger { background:var(--danger); }
    .combo { display:flex; gap:.4rem; }
    .combo input { flex:1; }
    .choice-toggle { width:40px; border:1px solid var(--border); border-radius:6px; background:var(--surface); color:var(--text); }
    .choice-menu { position:relative; margin-top:.3rem; max-height:220px; overflow-y:auto; border:1px solid var(--border); border-radius:6px; background:var(--surface); box-shadow:0 6px 20px rgba(0,0,0,.08); }
    .choice-option { padding:.45rem .65rem; border-bottom:1px solid var(--border); cursor:pointer; }
    .choice-option:last-child { border-bottom:0; }
    .choice-option:hover { background:var(--bg); }
    .header-actions { display:flex; align-items:center; gap:.6rem; }
    .header-actions span { color:var(--muted); font-size:.82rem; }
    .item { display:flex; align-items:center; justify-content:space-between; gap:.7rem; padding:.65rem 0; border-bottom:1px solid var(--border); }
    .item:last-child { border-bottom:0; }
    .item strong { display:block; }
    .item small { color:var(--muted); }
    .status { margin-top:1rem; padding:.7rem; border-radius:6px; background:#eaf4f1; color:var(--accent); }
    .status.error { background:#fbe9e7; color:var(--danger); }
    @media (max-width:720px){ .grid{grid-template-columns:1fr;} }
  </style>
</head>
<body>
  <header><div class="wrap"><h1>博客内容管理</h1><div class="header-actions"><span id="publishMode"></span><button id="publishButton" class="primary">确认更新</button></div></div></header>
  <div class="wrap">
    <nav id="tabs">
      <button class="tab active" data-panel="posts">文章</button>
      <button class="tab" data-panel="tags">标签</button>
      <button class="tab" data-panel="badges">标记</button>
      <button class="tab" data-panel="categories">分类</button>
      <button class="tab" data-panel="timeline">时间线</button>
      <button class="tab" data-panel="profile">简介</button>
      <button class="tab" data-panel="settings">设置</button>
    </nav>
    <main>
      <section class="panel active" id="panel-posts">
        <div class="grid">
          <form class="card" id="postForm">
            <h2>新建文章</h2>
            <label>标题</label><input name="title" required />
            <label>摘要</label><input name="description" />
            <label>日期</label><input name="date" type="date" />
            <label>分类</label>
            <div class="combo"><input name="category" placeholder="选择或填写分类" /><button type="button" class="choice-toggle" data-combo-toggle="categoryMenu">▾</button></div>
            <div class="choice-menu" id="categoryMenu" hidden></div>
            <label>标记</label>
            <div class="combo"><input name="badge" placeholder="选择或填写标记" /><button type="button" class="choice-toggle" data-combo-toggle="badgeMenu">▾</button></div>
            <div class="choice-menu" id="badgeMenu" hidden></div>
            <label>标签</label>
            <div class="combo"><input name="tags" placeholder="选择或填写标签，多个用逗号分隔" /><button type="button" class="choice-toggle" data-combo-toggle="tagMenu">▾</button></div>
            <div class="choice-menu" id="tagMenu" hidden></div>
            <label>正文 Markdown</label><textarea name="content" required></textarea>
            <small style="display:block;margin-top:.35rem;color:var(--muted);font-size:.8rem">可直接 Ctrl+V 粘贴图片；Obsidian 的 ![[图片名]] 会自动解析。</small>
            <div class="actions"><button class="primary" type="submit">保存</button></div>
          </form>
          <div class="card">
            <h2>现有文章</h2>
            <div id="postList"></div>
          </div>
        </div>
      </section>

      <section class="panel" id="panel-tags">
        <div class="grid">
          <form class="card" id="tagForm">
            <h2>新建标签</h2>
            <label>标签名</label><input name="name" required />
            <label>英文短名</label><input name="slug" placeholder="留空则自动生成" />
            <div class="actions"><button class="primary" type="submit">保存</button></div>
          </form>
          <div class="card"><h2>现有标签</h2><div id="tagList"></div></div>
        </div>
      </section>

      <section class="panel" id="panel-badges">
        <div class="grid">
          <form class="card" id="badgeForm">
            <h2>新建标记</h2>
            <label>标记名</label><input name="name" required />
            <div class="actions"><button class="primary" type="submit">保存</button></div>
          </form>
          <div class="card"><h2>现有标记</h2><div id="badgeList"></div></div>
        </div>
      </section>

      <section class="panel" id="panel-categories">
        <div class="grid">
          <form class="card" id="categoryForm">
            <h2>新建分类</h2>
            <label>分类名</label><input name="name" required />
            <label>英文短名</label><input name="slug" placeholder="留空则自动生成" />
            <label>说明</label><input name="description" />
            <div class="actions"><button class="primary" type="submit">保存</button></div>
          </form>
          <div class="card"><h2>现有分类</h2><div id="categoryList"></div></div>
        </div>
      </section>

      <section class="panel" id="panel-timeline">
        <div class="grid">
          <form class="card" id="timelineForm">
            <h2>新建时间线</h2>
            <label>日期</label><input name="date" type="date" required />
            <label>标题</label><input name="title" required />
            <label>说明</label><input name="description" />
            <div class="actions"><button class="primary" type="submit">保存</button></div>
          </form>
          <div class="card"><h2>现有时间线</h2><div id="timelineList"></div></div>
        </div>
      </section>

      <section class="panel" id="panel-profile">
        <form class="card" id="profileForm" style="max-width:720px">
          <h2>个人简介</h2>
          <label>昵称</label><input name="nickname" required />
          <label>头像路径</label><input name="avatar" />
          <label>简介</label><textarea name="bio"></textarea>
          <div class="actions"><button class="primary" type="submit">保存</button></div>
        </form>
      </section>

      <section class="panel" id="panel-settings">
        <div class="grid">
          <form class="card" id="imageSourceForm">
            <h2>添加图片源文件夹</h2>
            <label>文件夹路径</label><input name="source" placeholder="例如：D:\图片" required />
            <div class="actions"><button class="primary" type="submit">添加</button></div>
          </form>
          <div class="card"><h2>现有图片源文件夹</h2><div id="imageSourceList"></div></div>
        </div>
      </section>

      <div id="status" class="status" hidden></div>
    </main>
  </div>
  <script>
    let state = { posts:[], tags:[], categories:[], timeline:[], profile:{}, imageSources:[], badges:[] };
    const status = document.getElementById('status');

    function showStatus(message, isError) {
      status.hidden = false;
      status.textContent = message;
      status.classList.toggle('error', Boolean(isError));
      if (!isError) setTimeout(() => { status.hidden = true; }, 4000);
    }

    async function api(method, path, body) {
      const response = await fetch(path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || '操作失败');
      return payload;
    }

    function setDateDefaults() {
      const today = new Date().toISOString().slice(0, 10);
      document.querySelectorAll('input[type="date"]').forEach((input) => { if (!input.value) input.value = today; });
    }

    function fillSelect(select, items, valueKey, labelKey) {
      select.innerHTML = '<option value="">请选择</option>' + items.map((item) => {
        const value = valueKey ? item[valueKey] : item;
        const label = labelKey ? item[labelKey] : item;
        return '<option value="' + value + '">' + label + '</option>';
      }).join('');
    }

    function renderChoiceMenu(menuId, options, onSelect) {
      const menu = document.getElementById(menuId);
      menu.innerHTML = options.length ? options.map((option) =>
        '<div class="choice-option" data-value="' + option + '">' + option + '</div>'
      ).join('') : '<div class="choice-option">暂无选项</div>';
      menu.querySelectorAll('.choice-option').forEach((option) => {
        option.addEventListener('click', () => {
          if (option.dataset.value) onSelect(option.dataset.value);
          menu.hidden = true;
        });
      });
    }

    function render() {
      const postList = document.getElementById('postList');
      postList.innerHTML = state.posts.length ? state.posts.map((post) =>
        '<div class="item"><div><strong>' + post.title + '</strong><small>' + post.date + ' · ' + post.category + '</small></div><button class="danger" data-delete-post="' + post.slug + '">删除</button></div>'
      ).join('') : '<div class="item"><small>暂无文章</small></div>';

      const tagList = document.getElementById('tagList');
      tagList.innerHTML = state.tags.length ? state.tags.map((tag) =>
        '<div class="item"><div><strong>' + tag.name + '</strong><small>' + tag.count + ' 篇文章</small></div><button class="danger" data-delete-tag="' + tag.name + '">删除</button></div>'
      ).join('') : '<div class="item"><small>暂无标签</small></div>';

      const badgeList = document.getElementById('badgeList');
      badgeList.innerHTML = state.badges.length ? state.badges.map((badge) =>
        '<div class="item"><div><strong>' + badge + '</strong></div><button class="danger" data-delete-badge="' + badge + '">删除</button></div>'
      ).join('') : '<div class="item"><small>暂无标记</small></div>';

      const categoryList = document.getElementById('categoryList');
      categoryList.innerHTML = state.categories.length ? state.categories.map((category) =>
        '<div class="item"><div><strong>' + category.name + '</strong><small>' + category.slug + '</small></div><button class="danger" data-delete-category="' + category.slug + '">删除</button></div>'
      ).join('') : '<div class="item"><small>暂无分类</small></div>';

      const timelineList = document.getElementById('timelineList');
      timelineList.innerHTML = state.timeline.length ? state.timeline.map((item, index) =>
        '<div class="item"><div><strong>' + item.title + '</strong><small>' + item.date + '</small></div><button class="danger" data-delete-timeline="' + index + '">删除</button></div>'
      ).join('') : '<div class="item"><small>暂无时间线</small></div>';

      const imageSourceList = document.getElementById('imageSourceList');
      imageSourceList.innerHTML = state.imageSources.length ? state.imageSources.map((source) =>
        '<div class="item"><div><strong>' + source + '</strong></div><button class="danger" data-delete-image-source="' + source + '">删除</button></div>'
      ).join('') : '<div class="item"><small>还没有图片源文件夹</small></div>';

      renderChoiceMenu('badgeMenu', state.badges, (value) => {
        document.querySelector('input[name="badge"]').value = value;
      });
      renderChoiceMenu('categoryMenu', state.categories.map((category) => category.name), (value) => {
        document.querySelector('input[name="category"]').value = value;
      });
      renderChoiceMenu('tagMenu', state.tags.map((tag) => tag.name), (value) => {
        const input = document.querySelector('input[name="tags"]');
        const current = input.value.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
        input.value = current.includes(value) ? current.join(', ') : [...current, value].join(', ');
      });

      document.querySelector('input[name="nickname"]').value = state.profile.nickname || '';
      document.querySelector('input[name="avatar"]').value = state.profile.avatar || '';
      document.querySelector('textarea[name="bio"]').value = state.profile.bio || '';
    }

    async function load() {
      const payload = await api('GET', '/api/state');
      state = payload.data;
      setDateDefaults();
      render();
      document.getElementById('publishMode').textContent = payload.publishMode;
    }

    document.getElementById('tabs').addEventListener('click', (event) => {
      const tab = event.target.closest('.tab');
      if (!tab) return;
      document.querySelectorAll('.tab').forEach((item) => item.classList.remove('active'));
      document.querySelectorAll('.panel').forEach((item) => item.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('panel-' + tab.dataset.panel).classList.add('active');
    });

    document.addEventListener('click', async (event) => {
      const post = event.target.closest('[data-delete-post]');
      const tag = event.target.closest('[data-delete-tag]');
      const badge = event.target.closest('[data-delete-badge]');
      const category = event.target.closest('[data-delete-category]');
      const timeline = event.target.closest('[data-delete-timeline]');
      const imageSource = event.target.closest('[data-delete-image-source]');
      if (post && confirm('确定删除这篇文章？')) {
        try { await api('DELETE', '/api/posts', { slug: post.dataset.deletePost }); showStatus('已删除，等待确认更新'); await load(); }
        catch (error) { showStatus(error.message, true); }
      }
      if (tag && confirm('确定删除这个标签？会从所有文章中移除。')) {
        try { await api('DELETE', '/api/tags', { name: tag.dataset.deleteTag }); showStatus('已删除，等待确认更新'); await load(); }
        catch (error) { showStatus(error.message, true); }
      }
      if (badge && confirm('确定删除这个标记？')) {
        try { await api('DELETE', '/api/badges', { name: badge.dataset.deleteBadge }); showStatus('已删除，等待确认更新'); await load(); }
        catch (error) { showStatus(error.message, true); }
      }
      if (category && confirm('确定删除这个分类？')) {
        try { await api('DELETE', '/api/categories', { slug: category.dataset.deleteCategory }); showStatus('已删除，等待确认更新'); await load(); }
        catch (error) { showStatus(error.message, true); }
      }
      if (timeline && confirm('确定删除这条时间线？')) {
        try { await api('DELETE', '/api/timeline', { index: Number(timeline.dataset.deleteTimeline) }); showStatus('已删除，等待确认更新'); await load(); }
        catch (error) { showStatus(error.message, true); }
      }
      if (imageSource && confirm('确定删除这个图片源文件夹？')) {
        try { await api('DELETE', '/api/image-sources', { source: imageSource.dataset.deleteImageSource }); showStatus('已删除'); await load(); }
        catch (error) { showStatus(error.message, true); }
      }
    });

    async function submitForm(id, path) {
      const form = document.getElementById(id);
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        try { await api('POST', path, data); form.reset(); setDateDefaults(); showStatus('已保存，等待确认更新'); await load(); }
        catch (error) { showStatus(error.message, true); }
      });
    }

    submitForm('postForm', '/api/posts');
    submitForm('tagForm', '/api/tags');
    submitForm('badgeForm', '/api/badges');
    submitForm('categoryForm', '/api/categories');
    submitForm('timelineForm', '/api/timeline');
    submitForm('profileForm', '/api/profile');
    submitForm('imageSourceForm', '/api/image-sources');
    document.querySelectorAll('[data-combo-toggle]').forEach((button) => {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const menu = document.getElementById(button.dataset.comboToggle);
        const isHidden = menu.hidden;
        document.querySelectorAll('.choice-menu').forEach((item) => { item.hidden = true; });
        menu.hidden = !isHidden;
      });
    });
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.choice-menu') && !event.target.closest('.choice-toggle')) {
        document.querySelectorAll('.choice-menu').forEach((item) => { item.hidden = true; });
      }
    });
    const contentInput = document.querySelector('textarea[name="content"]');
    function insertAtCursor(textarea, text) {
      const start = textarea.selectionStart ?? textarea.value.length;
      const end = textarea.selectionEnd ?? textarea.value.length;
      textarea.value = textarea.value.slice(0, start) + text + textarea.value.slice(end);
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
      textarea.focus();
    }
    contentInput.addEventListener('paste', async (event) => {
      const items = Array.from(event.clipboardData?.items ?? []);
      const imageItems = items.filter((item) => item.kind === 'file' && item.type.startsWith('image/'));
      if (imageItems.length > 0) {
        event.preventDefault();
        for (const item of imageItems) {
          const file = item.getAsFile();
          if (!file) continue;
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
          try {
            const payload = await api('POST', '/api/images', { filename: file.name, data: dataUrl });
            insertAtCursor(contentInput, '![图片](' + payload.path + ')\\n');
          } catch (error) {
            showStatus(error.message, true);
          }
        }
        showStatus('图片已粘贴到正文');
        return;
      }

      setTimeout(async () => {
        if (!contentInput.value.includes('![[')) return;
        try {
          const payload = await api('POST', '/api/resolve-images', { markdown: contentInput.value });
          contentInput.value = payload.markdown;
          showStatus(payload.missing.length ? '部分图片未找到：' + payload.missing.join('、') : 'Obsidian 图片已自动处理');
        } catch (error) {
          showStatus(error.message, true);
        }
      }, 50);
    });
    document.getElementById('publishButton').addEventListener('click', async () => {
      try {
        await api('POST', '/api/publish');
        showStatus('已提交并推送到 GitHub');
      } catch (error) {
        showStatus(error.message, true);
      }
    });
    load();
  </script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(adminHtml);
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/state") {
      sendJson(res, 200, {
        ok: true,
        publishMode: shouldPublish ? "修改后请点右上角确认更新" : "测试模式，不发布",
        data: readState(),
      });
      return;
    }

    const body = await readBody(req);
    if (req.method === "POST" && url.pathname === "/api/posts") {
      const slug = await createPost(body);
      sendJson(res, 200, { ok: true, slug });
      return;
    }

    if (req.method === "DELETE" && url.pathname === "/api/posts") {
      deletePost(body.slug);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/tags") {
      createTag(body.name, body.slug);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/badges") {
      addBadge(body.name);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "DELETE" && url.pathname === "/api/tags") {
      deleteTag(body.name);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/categories") {
      createCategory(body);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "DELETE" && url.pathname === "/api/categories") {
      deleteCategory(body.slug);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/timeline") {
      createTimeline(body);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "DELETE" && url.pathname === "/api/timeline") {
      deleteTimeline(body.index);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/profile") {
      saveProfile(body);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/images") {
      const imagePath = saveImage(body);
      sendJson(res, 200, { ok: true, path: imagePath });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/resolve-images") {
      const result = resolveObsidianImages(String(body.markdown ?? ""));
      sendJson(res, 200, { ok: true, ...result });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/image-sources") {
      addImageSource(body.source);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "DELETE" && url.pathname === "/api/image-sources") {
      removeImageSource(body.source);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/api/publish") {
      const result = await publish("Update content from admin");
      sendJson(res, 200, { ok: true, ...result });
      return;
    }

    sendJson(res, 404, { ok: false, error: "接口不存在" });
  } catch (error) {
    sendJson(res, 400, { ok: false, error: error.message || "操作失败" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`博客内容管理已启动：http://${HOST}:${PORT}`);
  console.log(shouldPublish ? "修改内容后，请在网页右上角点“确认更新”发布。" : "测试模式：只修改本地文件，不自动发布。");
});
