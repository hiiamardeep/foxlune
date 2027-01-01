import { useState, type ReactNode, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { imagePath, type Edition, type Catalogue } from "../../lib/catalogue";
import { day } from "../../lib/billing";
import { networks, platforms, socialUrl } from "../../lib/social";
import { Drawer } from "../lead";
import { request } from "../client";

export type Selection = { key: keyof Catalogue | "serviceFaq"; i: number };
type Props = {
  edition: Edition;
  selection: Selection;
  title: string;
  onClose: () => void;
  onSave: (edition: Edition) => void;
};
function initial({ content, pages }: Edition, { key, i }: Selection) {
  const c = structuredClone(content);
  if (key === "seo" && !c.seo.some((x) => x.path === pages[i].path)) c.seo.push({ ...pages[i] });
  if (i >= 0) return c;
  const service = c.services[0].slug;
  switch (key) {
    case "services":
      c.services.push({
        slug: "",
        name: "",
        art: "stack",
        intro: "",
        heading: "",
        body: "",
        price: "Custom quote",
        timing: "",
        offerings: [],
        faq: [],
      });
      break;
    case "websites":
      c.websites.push({ name: "", price: "", timing: "" });
      break;
    case "marketingPlans":
      c.marketingPlans.push({ name: "", price: "", features: [] });
      break;
    case "articles":
      c.articles.unshift({
        title: "",
        slug: "",
        topic: "",
        description: "",
        lead: "",
        sections: [{ title: "", paragraphs: [] }],
        takeaway: "",
        service,
        offering: "",
        image: "blueprint",
        alt: "",
        published: "",
        link: "Explore service",
      });
      break;
    case "work":
      c.work.unshift({
        slug: "",
        name: "",
        type: "",
        service,
        art: "",
        task: "",
        idea: "",
        details: [],
        measure: "",
        visible: false,
        concept: false,
      });
      break;
    case "testimonials":
      c.testimonials.push({ name: "", company: "", quote: "", visible: false });
      break;
  }
  return c;
}
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-|-$/g, "");
export function Editor({ edition, selection, title, onClose, onSave }: Props) {
  const { key, i } = selection;
  const [draft, setDraft] = useState(() => initial(edition, selection));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [dirty, setDirty] = useState(false);
  const adding = i < 0;
  // Each input edits a fresh copy. Only Save publishes the changes.
  const c = structuredClone(draft);
  function change(action: () => void) {
    action();
    setDirty(true);
    setDraft(c);
    setError("");
  }
  function close() {
    if (!busy && (!dirty || window.confirm("Discard your changes?"))) onClose();
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy("Saving…");
    setError("");
    try {
      onSave(await request<Edition>("/api/content", "PUT", { version: edition.version, content: draft }));
    } catch (e) {
      setError((e as Error).message);
      setBusy("");
    }
  }
  function field(
    label: string,
    value: string,
    set: (s: string) => void,
    max: number,
    rows = 0,
    required = true,
  ) {
    const input = {
      value,
      required,
      maxLength: max,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        change(() => set(e.target.value)),
    };
    return (
      <label>
        {label}
        {rows ? <textarea {...input} rows={rows} /> : <input {...input} />}
      </label>
    );
  }
  function lines(label: string, values: string[], set: (v: string[]) => void, paragraphs = false) {
    return field(
      label + " · one per line",
      values.join("\n"),
      (s) => set(s.split("\n")),
      paragraphs ? 480000 : 20000,
      paragraphs ? 7 : 4,
    );
  }
  function dropdown(label: string, value: string, set: (s: string) => void, options: string[][]) {
    return (
      <label>
        {label}
        <select value={value} onChange={(e) => change(() => set(e.target.value))}>
          {options.map(([id, name]) => (
            <option value={id} key={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function service(value: string, set: (s: string) => void) {
    return dropdown(
      "Related service",
      value,
      set,
      c.services.map((s) => [s.slug, s.name]),
    );
  }
  function url(item: { slug: string }, name: string, locked: boolean) {
    return (
      <label>
        URL slug
        <input
          value={item.slug}
          readOnly={locked}
          required
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          maxLength={60}
          placeholder="short-page-name"
          onChange={(e) => change(() => (item.slug = e.target.value))}
        />
        {!locked && (
          <button
            type="button"
            className="crm-link"
            onClick={() => change(() => (item.slug = slugify(name)))}
          >
            Generate from name
          </button>
        )}
      </label>
    );
  }
  function toggle(label: string, value: boolean, set: (v: boolean) => void) {
    return (
      <label className="cms-check">
        <input type="checkbox" checked={value} onChange={(e) => change(() => set(e.target.checked))} />
        {label}
      </label>
    );
  }
  function add(label: string, action: () => void) {
    return (
      <button className="crm-btn" type="button" onClick={() => change(action)}>
        <Plus />
        {label}
      </button>
    );
  }
  function remove(label: string, action: () => void) {
    return (
      <button className="crm-link" type="button" onClick={() => change(action)}>
        <Trash2 />
        {label}
      </button>
    );
  }
  function picture(value: string, set: (s: string) => void, options: string[] = []) {
    async function upload(file: File) {
      if (file.size > 5242880) {
        setError("Choose an image up to 5 MB.");
        return;
      }
      setBusy("Uploading…");
      setError("");
      try {
        const r = await fetch("/api/content/image", {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });
        const result = await r.json();
        if (!r.ok) throw Error(result.error || "Upload failed.");
        change(() => set(result.key));
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setBusy("");
      }
    }
    const custom = value.startsWith("upload-");
    return (
      <div className="cms-picture">
        {value && (custom || options.includes(value)) && (
          <img alt="Cover preview" src={imagePath(value, key === "articles" ? "jpg" : "webp")} />
        )}
        {!!options.length &&
          dropdown("Cover image", value, set, [
            ...(custom ? [[value, "Uploaded image"]] : []),
            ...options.map((o) => [o, o]),
          ])}
        <label>
          Upload a cover · JPG, PNG or WebP up to 5 MB
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required={!value}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    );
  }
  function fields(): ReactNode {
    switch (key) {
      case "services": {
        const s = c.services.at(i)!;
        return (
          <>
            {field("Service name", s.name, (v) => (s.name = v), 65)}
            {url(s, s.name, !adding)}
            {field("Summary", s.intro, (v) => (s.intro = v), 600, 3)}
            {field("Page heading", s.heading, (v) => (s.heading = v), 180)}
            {field("Description", s.body, (v) => (s.body = v), 3000, 5)}
            {["digital-marketing", "web-development"].includes(s.slug) ? (
              <p>Starting price follows the first package in Pricing.</p>
            ) : (
              field("Starting price or quote label", s.price, (v) => (s.price = v), 120)
            )}
            {field("Timeline", s.timing, (v) => (s.timing = v), 140)}
            {picture(s.art, (v) => (s.art = v), ["signal", "code", "mobile", "stack"])}
            <h3>Offerings</h3>
            {s.offerings.map((o, j) => {
              const existing = !adding && j < edition.content.services[i].offerings.length;
              return (
                <details key={j} open={!existing}>
                  <summary>{o.name || "New offering"}</summary>
                  <div className="lead-form">
                    {field("Offering name", o.name, (v) => (o.name = v), 65)}
                    {url(o, o.name, existing)}
                    {field("Benefit", o.benefit, (v) => (o.benefit = v), 600, 3)}
                    {field("Timeline", o.timing, (v) => (o.timing = v), 140)}
                    {lines("What’s included", o.includes, (v) => (o.includes = v))}
                    {dropdown("Featured project", o.project, (v) => (o.project = v), [
                      ["", "None"],
                      ...c.work.map((p) => [p.slug, p.name]),
                    ])}
                    {!existing && remove("Remove offering", () => s.offerings.splice(j, 1))}
                  </div>
                </details>
              );
            })}
            {add("Add offering", () =>
              s.offerings.push({ name: "", slug: "", project: "", benefit: "", includes: [], timing: "" }),
            )}
          </>
        );
      }
      case "websites":
      case "marketingPlans": {
        const plan = c[key].at(i)!;
        return (
          <>
            {field("Package name", plan.name, (v) => (plan.name = v), 58)}
            {field("Price in rupees", plan.price, (v) => (plan.price = v), 15)}
            {"features" in plan
              ? lines("Features", plan.features, (v) => (plan.features = v))
              : field("Timeline", plan.timing, (v) => (plan.timing = v), 140)}
          </>
        );
      }
      case "articles": {
        const a = c.articles[adding ? 0 : i];
        const related = c.services.find((s) => s.slug === a.service)!;
        return (
          <>
            {field("Title", a.title, (v) => (a.title = v), 140)}
            {url(a, a.title, !adding)}
            {field("Topic", a.topic, (v) => (a.topic = v), 48)}
            {field("Summary", a.description, (v) => (a.description = v), 450, 3)}
            {picture(a.image, (v) => (a.image = v), ["blueprint", "cafe", "flight"])}
            {field("Image description", a.alt, (v) => (a.alt = v), 250)}
            {field("Introduction", a.lead, (v) => (a.lead = v), 3000, 4)}
            {a.sections.map((s, j) => (
              <div className="cms-group" key={j}>
                {field("Section " + (j + 1) + " heading", s.title, (v) => (s.title = v), 190)}
                {lines("Paragraphs", s.paragraphs, (v) => (s.paragraphs = v), true)}
                {s.paragraphs.includes("{{website-prices}}") && (
                  <small>The website prices placeholder inserts the current packages.</small>
                )}
                {a.sections.length > 1 && remove("Remove section", () => a.sections.splice(j, 1))}
              </div>
            ))}
            {add("Add section", () => a.sections.push({ title: "", paragraphs: [] }))}
            {field("Takeaway", a.takeaway, (v) => (a.takeaway = v), 2000, 3)}
            {service(a.service, (v) => {
              a.service = v;
              a.offering = "";
            })}
            {dropdown("Related offering", a.offering, (v) => (a.offering = v), [
              ["", "Service overview"],
              ...related.offerings.map((o) => [o.slug, o.name]),
            ])}
            {field("Link text", a.link, (v) => (a.link = v), 90)}
            {toggle("Publish article", !!a.published, (v) => (a.published = v ? day() : ""))}
            {a.published && (
              <label>
                Publication date
                <input
                  type="date"
                  value={a.published}
                  max={day()}
                  required
                  onChange={(e) => change(() => (a.published = e.target.value))}
                />
              </label>
            )}
          </>
        );
      }
      case "work": {
        const p = c.work[adding ? 0 : i];
        return (
          <>
            {field("Project name", p.name, (v) => (p.name = v), 58)}
            {url(p, p.name, !adding)}
            {service(p.service, (v) => (p.service = v))}
            {field("Project type", p.type, (v) => (p.type = v), 120)}
            {picture(p.art, (v) => (p.art = v))}
            {field("Brief", p.task, (v) => (p.task = v), 700, 3)}
            {field("Approach", p.idea, (v) => (p.idea = v), 4000, 5)}
            {lines("Deliverables", p.details, (v) => (p.details = v))}
            {field("Success measures", p.measure, (v) => (p.measure = v), 1000, 3)}
            {toggle("Label as a concept", p.concept !== false, (v) => (p.concept = v))}
            {toggle("Show in portfolio", p.visible !== false, (v) => (p.visible = v))}
          </>
        );
      }
      case "testimonials": {
        const t = c.testimonials.at(i)!;
        return (
          <>
            {field("Client name", t.name, (v) => (t.name = v), 100)}
            {field("Company (optional)", t.company, (v) => (t.company = v), 130, 0, false)}
            {field("Quote", t.quote, (v) => (t.quote = v), 900, 6)}
            {toggle("Show on home page", t.visible, (v) => (t.visible = v))}
            {!adding && remove("Remove testimonial", () => c.testimonials.splice(i, 1))}
          </>
        );
      }
      case "social": {
        const platform = platforms[i];
        const value = c.social[platform] ?? "";
        const href = socialUrl(platform, value);
        return (
          <>
            <p>
              Saving publishes this link on the contact page and in the site footer. Clear the field and save
              to hide it.
            </p>
            <label>
              {networks[platform].hint}
              <input
                value={value}
                maxLength={500}
                autoCapitalize="none"
                spellCheck={false}
                placeholder={platform === "whatsapp" ? "0000000000" : undefined}
                onChange={(e) => change(() => (c.social[platform] = e.target.value))}
              />
            </label>
            {href ? (
              <a className="crm-link" href={href} target="_blank" rel="noopener noreferrer">
                Preview {href}
              </a>
            ) : value.trim() ? (
              <small role="alert">Check the {networks[platform].name} details before saving.</small>
            ) : null}
          </>
        );
      }
      case "seo": {
        const page = edition.pages[i];
        const s = c.seo.find((s) => s.path === page.path);
        if (!s) return <p>Save to restore the automatically generated title and description.</p>;
        return (
          <>
            <p>{page.path}</p>
            {field("Search title", s.title, (v) => (s.title = v), 140)}
            <small>{s.title.length} characters · Foxlune is added to the end.</small>
            {field("Meta description", s.description, (v) => (s.description = v), 450, 5)}
            <small>{s.description.length} characters</small>
            {remove("Restore automatic metadata", () => (c.seo = c.seo.filter((x) => x.path !== page.path)))}
          </>
        );
      }
      default: {
        const faq = key === "serviceFaq" ? c.services[i].faq : c[key];
        return (
          <>
            {key === "serviceFaq" && <h3>{c.services[i].name}</h3>}
            {faq.map((item, j) => (
              <div className="cms-group" key={j}>
                {field("Question " + (j + 1), item[0], (v) => (item[0] = v), 250, 2)}
                {field("Answer", item[1], (v) => (item[1] = v), 2000, 4)}
                {remove("Remove question", () => faq.splice(j, 1))}
              </div>
            ))}
            {add("Add question", () => faq.push(["", ""]))}
          </>
        );
      }
    }
  }
  const removing = key === "testimonials" && c.testimonials.length < edition.content.testimonials.length;
  return (
    <Drawer title={title} onClose={close}>
      <form onSubmit={save} className="cms-editor">
        <fieldset disabled={!!busy} className="lead-form">
          {removing ? <p>Save to remove this testimonial from the site.</p> : fields()}
        </fieldset>
        <footer>
          {error && (
            <p role="alert" className="crm-error">
              {error}
            </p>
          )}
          <button disabled={!!busy} className="crm-btn" type="button" onClick={close}>
            Cancel
          </button>
          <button disabled={!!busy} className="crm-btn primary">
            {busy ||
              (key === "articles"
                ? c.articles[adding ? 0 : i].published
                  ? "Save and publish"
                  : "Save as draft"
                : "Save changes")}
          </button>
        </footer>
      </form>
    </Drawer>
  );
}
