/* Enquiry form: carries the chosen package in, sends the enquiry, then confirms. */
(() => {
  const form = document.querySelector("[data-enquiry]");
  if (!form) return;
  const site = window.SITE;
  const params = new URLSearchParams(location.search);
  const status = form.querySelector("[data-status]");
  const button = form.querySelector("[type=submit]");
  const done = document.querySelector("[data-done]");

  // Package choices, with the one from the link already selected
  const options = [{ id: "", name: "Not sure yet" }, ...site.packages];
  if (site.founding.live || params.has("preview")) options.push(site.founding);
  const wanted = params.get("package");
  const selected = options.some((option) => option.id === wanted) ? wanted : "";
  options.forEach((option) => {
    const label = document.createElement("label");
    label.className = "choice";
    const input = document.createElement("input");
    Object.assign(input, { type: "radio", name: "Package", value: option.name, className: "sr-only" });
    input.checked = option.id === selected;
    const name = document.createElement("span");
    name.className = "font-semibold";
    name.textContent = option.name;
    label.append(input, name);
    if (option.price) {
      const price = document.createElement("span");
      price.textContent = "£" + option.price + "/month";
      label.append(price);
    }
    form.querySelector("[data-choices]").append(label);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    if (!site.formEndpoint) {
      status.textContent = "This form is not connected yet, so nothing was sent.";
      return;
    }
    const data = new FormData(form);
    data.append("_subject", "New enquiry: " + data.get("Package") + ", " + data.get("Business name"));
    button.disabled = true;
    button.textContent = "Sending";
    status.textContent = "";
    try {
      const reply = await fetch(site.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!reply.ok) throw new Error("HTTP " + reply.status);
      done.querySelector("[data-done-package]").textContent = data.get("Package");
      done.querySelector("[data-done-email]").textContent = data.get("Email");
      form.hidden = true;
      done.hidden = false;
      done.querySelector("h2").focus();
    } catch {
      status.textContent = "Your enquiry was not sent. Check your connection and try again. Your details are still here.";
    } finally {
      button.disabled = false;
      button.textContent = "Send enquiry";
    }
  });
})();
