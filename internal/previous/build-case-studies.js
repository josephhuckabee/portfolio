#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const renderProjects = require("../work.js");

const sectionTitles = {
  "project-overview": "Project Overview",
  "problem-statement": "Problem Statement",
  "role-responsibilities": "Role & Responsibilities",
  "research-competitive-analysis": "Research & Competitive Analysis",
  "user-personas": "User Personas",
  "information-architecture": "Information Architecture",
  "user-flows": "User Flows",
  "low-fidelity-wireframes": "Low-Fidelity Wireframes",
  "visual-identity-design-system": "Visual Identity & Design System",
  "high-fidelity-designs": "High-Fidelity Designs",
  "interactive-prototype": "Interactive Prototype",
  "usability-testing-iterations": "Usability Testing & Iterations",
  "final-product": "Final Product",
  "outcomes-reflections": "Outcomes & Reflections"
};

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

function template(name, fields) {
  return read(`_includes/${name}.html`).trimEnd().replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw Error("Missing template field: " + key);
    return fields[key];
  });
}

function url(value, external = false) {
  if (typeof value !== "string" || !value.trim()) throw Error("Missing URL");
  if (external || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) {
    if (!/^https:\/\//i.test(value) || !new URL(value).hostname) throw Error("Invalid HTTPS URL: " + value);
  }
  return escape(value);
}

function link(item) {
  if (!item.url || !item.label) return "";
  return `<a class="project-link" href="${url(item.url,true)}" target="_blank" rel="noopener noreferrer">${escape(item.label)} <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in a new tab)</span></a>`;
}

function renderBlock(block) {
  if (block.type === "text") {
    if (!block.text?.trim() || /^To complete\b/i.test(block.text)) return "";
    const text = escape(block.text).replace(/^([^\n]{1,55}?) — /, "<strong>$1</strong> — ");
    return `<p>${text}</p>`;
  }
  if (block.type === "link") return link(block);
  if (!block.src?.trim()) return "";
  const caption = block.caption ? `<figcaption>${escape(block.caption)}</figcaption>` : "";
  if (block.type === "image") {
    if (!block.alt) throw Error("Images require descriptive alt text.");
    return `<figure><img src="${url(block.src)}" alt="${escape(block.alt)}" loading="lazy" decoding="async">${caption}</figure>`;
  }
  if (block.type === "video") {
    const poster = block.poster ? ` poster="${url(block.poster)}"` : "";
    const tracks = (block.tracks || []).map(track => `<track kind="captions" src="${url(track.src)}" srclang="${escape(track.lang)}" label="${escape(track.label)}">`).join("");
    return `<figure><video controls preload="metadata" playsinline aria-label="${escape(block.title || "Project video")}"${poster}><source src="${url(block.src)}">${tracks}<a href="${url(block.src)}">Download video</a></video>${caption}</figure>`;
  }
  if (!["figma","demo"].includes(block.type) || !block.title) throw Error("Expected a titled Figma or demo embed.");
  if (block.type === "figma" && !["www.figma.com","embed.figma.com"].includes(new URL(block.src).hostname)) {
    throw Error("Use a Figma embed URL.");
  }
  return `<figure><iframe src="${url(block.src,true)}" title="${escape(block.title)}" loading="lazy" allowfullscreen></iframe>${caption}</figure>`;
}

function renderStudy(p, fields) {
  const study = JSON.parse(read(`case-studies/content/${p.slug}.json`));
  const byId = new Map();
  for (const s of study.sections) {
    if (!Object.hasOwn(sectionTitles,s.id) || byId.has(s.id)) throw Error(p.slug + ": invalid or repeated section " + s.id);
    byId.set(s.id, s);
  }
  const sections = Object.entries(sectionTitles).map(([id, label], i) => {
    const section = byId.get(id);
    const blocks = (section?.blocks || []).map(renderBlock).filter(Boolean);
    if (!blocks.length) return "";
    const notes = (section.notes || []).map(renderBlock).filter(Boolean).join("\n");
    if (notes) {
      blocks.push(`<details><summary>${escape(section.notesLabel || "Implementation notes")}</summary>${notes}</details>`);
    }
    const number = String(i+1).padStart(2, "0");
    return `      <section class="study-section" aria-labelledby="${id}"${id==="information-architecture"?' id="design-process"':""}>
        <h2 id="${id}"><span>${number}.</span> ${escape(section.title || label)}</h2>
        <div class="study-copy">
          ${blocks.join("\n          ")}
        </div>
      </section>`;
  }).filter(Boolean).join("\n");
  if (!sections) throw Error("No published sections for " + p.slug);
  const links = [link({label:"Visit Live Site",url:p.live}),link({label:"View Prototype",url:p.prototype}),link({label:"GitHub",url:p.github})].filter(Boolean);
  return template("case-study", {...fields,sections,links:links.length?`<div class="work-actions" id="project-links">${links.join("\n")}</div>`:""});
}

function renderArt(p, fields) {
  const gallery = p.type === "gallery";
  const pieces = p.pieces.filter(piece=>piece.image || piece.caption);
  if (!pieces.some(piece=>piece.image)) throw Error("Missing project artwork: " + p.slug);
  const figures = pieces.map((piece,i)=>{
    if(piece.image && !piece.alt) throw Error("Missing alt text for " + piece.image);
    const motion = piece.motion ? `<button class="motion-toggle" hidden data-motion="../${url(piece.motion)}" aria-pressed="false">Play animation</button>` : "";
    const image = piece.image ? `<a class="art-image" href="../${url(piece.image)}" aria-label="Enlarge ${escape(piece.title)}"><img src="../${url(piece.image)}" alt="${escape(piece.alt)}" loading="${i?"lazy":"eager"}" decoding="async"></a>` : "";
    return `<figure class="art-piece" id="piece-${i}">
        ${image}
        <figcaption><h2>${escape(piece.title)}</h2>${piece.caption?`<p>${escape(piece.caption)}</p>`:""}${motion}</figcaption>
      </figure>`;
  }).join("\n      ");
  const controls = gallery ? `<div class="gallery-controls" role="group" aria-label="Choose a logo" hidden>
        ${pieces.map((piece,i)=>`<button type="button" aria-controls="piece-${i}" aria-pressed="${!i}">${escape(piece.title)}</button>`).join("\n        ")}
      </div>` : "";
  return template("art-direction", {...fields,pieces:`<div class="${gallery?"art-gallery":"art-story"}">
      ${controls}
      ${figures}
    </div>
    <dialog class="art-viewer" aria-label="Enlarged artwork">
      <form method="dialog"><button type="submit" autofocus>Close</button></form>
      <img alt="">
    </dialog>
    <script src="../art.js" defer></script>`});
}

function build() {
  delete require.cache[require.resolve("../projects.js")];
  const projects = require("../projects.js");
  const cards = renderProjects(projects);
  const pages = new Map();
  for (const p of projects) {
    if (!p.title || !p.description || !p.alt || !p.tags.length || !["study","gallery","editorial"].includes(p.type)) throw Error("Incomplete project: " + p.slug);
    for (const src of [p.image, ...(p.pieces||[]).flatMap(piece=>[piece.image,piece.motion])].filter(Boolean)) {
      if (!fs.existsSync(path.join(root,src))) throw Error("Missing asset: "+src);
    }
    const study = p.type === "study";
    const file = (study?"case-studies/":"art-direction/")+p.slug+".html";
    const fields = {title:escape(p.title), description:escape(p.description), image:url(p.image), alt:escape(p.alt),
      category:study?"Product Design":"Art Direction", path:file};
    const main = study ? renderStudy(p,fields) : renderArt(p,fields);
    pages.set(file, template("project-page",{...fields,main})+"\n");
  }
  const work = read("work.html");
  const marker = /<!-- projects -->[\s\S]*?<!-- end projects -->/;
  if (!marker.test(work)) throw Error("Missing Work gallery markers");
  pages.set("work.html", work.replace(marker,()=>`<!-- projects -->\n${cards}\n      <!-- end projects -->`));
  for (const [file,html] of pages) {
    const dest = path.join(root,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    if (!fs.existsSync(dest) || read(file)!==html) fs.writeFileSync(dest,html);
  }
  console.log(`Generated Work and ${projects.length} project pages.`);
}

module.exports = build;
if (require.main === module) build();
