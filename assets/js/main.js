/* Fills the page from content.js and runs the menu. */
(() => {
  const site = window.SITE;
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  const steps = document.querySelector("[data-steps]");
  if (steps) site.steps.forEach((step, i) => {
    const li = make("li", "step relative pl-14 md:pl-0 md:pt-16");
    li.append(
      make("span", "step-dot absolute left-0 top-0 grid size-9 place-items-center rounded-full bg-ink font-semibold text-white", String(i + 1)),
      make("h3", "text-xl font-semibold tracking-tight", step.title),
      make("p", "mt-2 max-w-[34ch] text-lg leading-relaxed text-black/80", step.text)
    );
    steps.append(li);
  });

  const packages = document.querySelector("[data-packages]");
  if (packages) site.packages.forEach((pack) => {
    const li = make("li", "grid items-center gap-x-8 gap-y-4 border-t border-ink/20 py-8 md:grid-cols-[1fr_1fr_12rem] md:py-10");
    const price = make("p", "text-lg text-black/80");
    price.append(make("strong", "font-display text-3xl font-semibold tracking-tight text-black tabular-nums md:text-4xl", "£" + pack.price), " per month");
    const link = make("a", "btn bg-ink text-white hover:bg-indigo", "Choose " + pack.name);
    link.href = "contact.html?package=" + encodeURIComponent(pack.id);
    li.append(make("h3", "text-2xl font-semibold tracking-tight md:text-3xl", pack.name), price, link);
    if (pack.deliverables.length) {
      const list = make("ul", "list-disc space-y-1 pl-5 text-lg md:col-span-3");
      pack.deliverables.forEach((item) => list.append(make("li", "", item)));
      li.append(list);
    }
    packages.append(li);
  });

  // Side-by-side columns on the packages page
  const columns = document.querySelector("[data-package-columns]");
  if (columns) {
    site.packages.forEach((pack) => {
      const li = make("li", "flex flex-col gap-5 border-t border-ink/20 p-7 first:border-t-0 md:border-t-0 md:border-l md:p-10 md:first:border-l-0");
      const price = make("p", "text-lg text-black/80");
      price.append(make("strong", "block font-display text-5xl font-semibold tracking-tight text-black tabular-nums md:text-6xl", "£" + pack.price), "per month");
      const link = make("a", "btn mt-auto bg-ink text-white hover:bg-indigo", "Choose " + pack.name);
      link.href = "contact.html?package=" + encodeURIComponent(pack.id);
      li.append(make("h3", "text-2xl font-semibold tracking-tight", pack.name), price);
      if (pack.deliverables.length) {
        const list = make("ul", "list-disc space-y-2 pl-5 text-lg");
        pack.deliverables.forEach((item) => list.append(make("li", "", item)));
        li.append(list);
      }
      li.append(link);
      columns.append(li);
    });
    const note = document.querySelector("[data-deliverables-note]");
    if (note) note.hidden = site.packages.some((pack) => pack.deliverables.length);
  }

  // Founding 10 page
  const offer = document.querySelector("[data-offer]");
  if (offer) {
    const preview = new URLSearchParams(location.search).has("preview");
    const open = site.founding.live || preview;
    offer.hidden = !open;
    document.querySelector("[data-offer-closed]").hidden = open;
    offer.querySelector("[data-setup]").textContent = "£" + site.founding.setup;
    offer.querySelector("[data-monthly]").textContent = "£" + site.founding.price;
    offer.querySelectorAll("[data-offer-link]").forEach((link) => {
      link.href = "contact.html?package=" + site.founding.id + (preview ? "&preview" : "");
    });
  }

  const contact = {
    phone: site.phone && "tel:" + site.phone.replace(/[^\d+]/g, ""),
    whatsapp: site.whatsapp && "https://wa.me/" + site.whatsapp.replace(/\D/g, ""),
    email: site.email && "mailto:" + site.email
  };
  document.querySelectorAll("[data-contact]").forEach((el) => {
    const href = contact[el.dataset.contact];
    if (href) { el.href = href; el.hidden = false; }
  });

  // Menu. The browser handles Escape, keyboard focus and the page behind it.
  const menu = document.querySelector("[data-menu]");
  if (menu) {
    document.querySelector("[data-menu-open]").addEventListener("click", () => menu.showModal());
    menu.addEventListener("click", (e) => {
      if (e.target === menu || e.target.closest("a, [data-menu-close]")) menu.close();
    });
  }

  // The header is clear over the hero and white after it.
  const header = document.querySelector("[data-header]");
  const afterHero = document.querySelector("[data-after-hero]");
  if (header && afterHero) {
    const update = () => {
      header.dataset.solid = String(afterHero.getBoundingClientRect().top <= header.offsetHeight);
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }
})();
