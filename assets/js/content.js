/* EDIT WORDING AND PRICES HERE.
   Change the text between the quote marks, save, and refresh the page. */
window.SITE = {
  // Leave blank until confirmed. Call and WhatsApp links stay hidden while blank.
  phone: "",      // e.g. "020 7946 0000"
  whatsapp: "",   // international format, digits only, e.g. "442079460000"
  email: "",

  // Address that receives the enquiry form. The form cannot send until this is filled in.
  formEndpoint: "",

  // Founding 10 stays closed until live is true. To preview it: founding-10.html?preview
  founding: { live: false, id: "founding-10", name: "Founding 10", setup: 149, price: 49 },

  steps: [
    { title: "Get a free review", text: "We look at your website, Google listing and social pages, then tell you what to fix first." },
    { title: "Choose your package", text: "Pick Basic, Advanced or Enterprise. We explain what each one covers before you decide." },
    { title: "Approve your content", text: "You see the words and pictures first, and tell us what to change." },
    { title: "Go live", text: "We publish what you approved, ready for local customers to find." }
  ],

  // Add the exact deliverables from the business plan, e.g. deliverables: ["First item", "Second item"]
  packages: [
    { id: "basic", name: "Basic", price: 100, deliverables: [] },
    { id: "advanced", name: "Advanced", price: 250, deliverables: [] },
    { id: "enterprise", name: "Enterprise", price: 350, deliverables: [] }
  ]
};
