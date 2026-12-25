"use strict";

// Shared by the static generator and the live gallery.
function renderProjects(projects) {
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const ids = new Set();
  return projects.map((p, index) => {
    if (ids.has(p.slug) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) throw Error("Invalid or duplicate project slug: " + p.slug);
    ids.add(p.slug);
    const study = p.type === "study";
    const page = (study ? "case-studies/" : "art-direction/") + p.slug + ".html";
    if (!p.categories.length || p.categories.some(c => !["art-direction", "product-design"].includes(c))) throw Error("Invalid categories for " + p.slug);
    const title = escape(p.title);
    const action = study ? "View Case Study" : "View Project";
    const preview = p.type === "gallery" ? p.pieces.slice(0,4) : [p];
    if (p.live && !/^https:\/\//i.test(p.live)) throw Error("Use an HTTPS live URL for " + p.slug);
    const live = p.live ? `
          <a class="work-live" href="${escape(p.live)}" target="_blank" rel="noopener noreferrer" aria-label="Visit Live Site for ${title} (opens in a new tab)">Visit Live Site <span aria-hidden="true">↗</span></a>` : "";
    return `      <article class="work-card" data-categories="${escape(p.categories.join(" "))}" aria-labelledby="${p.slug}">
        <div class="work-preview ${escape(p.type)}" id="${p.slug}-preview">${preview.map(piece => `
          <img src="${escape(piece.image)}" alt="${escape(piece.alt)}" loading="${index < 2 ? "eager" : "lazy"}" decoding="async">`).join("")}
        </div>
        <h2 id="${p.slug}">${title}</h2>
        <p>${escape(p.description)}</p>
        <ul class="work-tags" aria-label="Disciplines">${p.tags.map(t=>`<li>${escape(t)}</li>`).join("")}</ul>
        <div class="work-actions">
          <a class="project-link" href="${page}" aria-label="${action} for ${title}">${action}</a>${live}
        </div>
      </article>`;
  }).join("\n");
}

function activateGallery(projects) {
  const gallery = document.getElementById("projects");
  const controls = document.querySelector(".work-filters");
  const buttons = [...controls.querySelectorAll("button")];
  const status = document.getElementById("work-status");
  // The checked-in HTML works without scripts. Pick up data-only edits during local previews.
  const fresh = document.createElement("template");
  fresh.innerHTML = renderProjects(projects);
  if (fresh.content.children.length !== gallery.children.length ||
      [...fresh.content.children].some((card,i) => !card.isEqualNode(gallery.children[i]))) {
    gallery.replaceChildren(fresh.content);
  }
  controls.hidden = false;

  function showCategory() {
    const query = new URL(location.href).searchParams.get("category");
    const selected = buttons.find(b => b.dataset.filter === query) || buttons[0];
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button === selected)));
    let count = 0;
    for (const card of gallery.children) {
      card.hidden = selected.dataset.filter !== "all" && !card.dataset.categories.split(" ").includes(selected.dataset.filter);
      if (!card.hidden) count++;
    }
    status.textContent = selected.textContent + ", " + count + (count === 1 ? " project" : " projects");
  }

  buttons.forEach(button => button.addEventListener("click", () => {
    const url = new URL(location.href);
    if (button.dataset.filter === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", button.dataset.filter);
    url.hash = "";
    if (url.href !== location.href) history.pushState(null, "", url);
    showCategory();
  }));
  window.addEventListener("popstate", showCategory);
  window.addEventListener("pageshow", showCategory);
  showCategory();
}

if (typeof module !== "undefined") module.exports = renderProjects;
else activateGallery(portfolioProjects);
