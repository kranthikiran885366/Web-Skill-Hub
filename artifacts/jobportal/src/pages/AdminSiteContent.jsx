import { useEffect, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveSiteContent, useSiteContent } from "@/services/siteContentService.js";

const inputClassName = "h-10 min-w-0 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const textareaClassName = "min-h-24 min-w-0 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

const editorSections = [
  ["home", "Homepage"],
  ["navigation", "Navigation"],
  ["employers", "Employers page"],
  ["categories", "Categories"],
  ["locations", "Locations"],
  ["faqs", "FAQs"],
  ["testimonials", "Process cards"],
  ["about", "About page"],
  ["legal", "Legal pages"],
  ["pageHeaders", "Page headings"],
  ["footer", "Footer"],
];

const pageOptions = [
  ["/about", "About"], ["/cart", "Cart"], ["/companies", "Companies"],
  ["/contact", "Contact"], ["/cookies", "Cookies"], ["/employers", "Employers"],
  ["/faq", "FAQ"], ["/jobs", "Jobs"], ["/my-learning", "My learning"],
  ["/forgot-password", "Password recovery"], ["/login", "Sign in"], ["/admin/login", "Admin sign in"],
  ["/post-opportunity", "Post an opportunity"], ["/signup", "Sign up"],
  ["/pricing", "Pricing"], ["/privacy", "Privacy"], ["/terms", "Terms"], ["/wishlist", "Wishlist"],
];

const categoryColors = [
  "bg-violet-100 text-violet-700", "bg-pink-100 text-pink-700", "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700", "bg-amber-100 text-amber-700", "bg-emerald-100 text-emerald-700",
  "bg-cyan-100 text-cyan-700", "bg-rose-100 text-rose-700",
];

function EditorField({ label, value, onChange, multiline = false, options = null }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium">
      <span>{label}</span>
      {options ? (
        <select value={value || ""} onChange={(event) => onChange(event.target.value)} className={inputClassName}>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : multiline ? (
        <textarea value={value || ""} onChange={(event) => onChange(event.target.value)} className={textareaClassName} />
      ) : (
        <input value={value || ""} onChange={(event) => onChange(event.target.value)} className={inputClassName} />
      )}
    </label>
  );
}

function RepeatableEditor({ title, items, fields, createItem, onChange, emptyMessage }) {
  const rows = Array.isArray(items) ? items : [];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{title} <span className="text-sm font-normal text-muted-foreground">({rows.length})</span></h3>
        <Button type="button" size="sm" variant="outline" onClick={() => onChange([...rows, createItem()])}><Plus className="mr-2 h-4 w-4" />Add</Button>
      </div>
      {rows.length === 0 && <p className="rounded-md border border-dashed p-5 text-center text-sm text-muted-foreground">{emptyMessage}</p>}
      {rows.map((item, index) => (
        <div key={item.id || index} className="grid min-w-0 gap-3 rounded-md border p-3 sm:grid-cols-2 sm:p-4">
          {fields.map((field) => (
            <div key={field.key} className={field.fullWidth ? "sm:col-span-2" : "min-w-0"}>
              <EditorField
                label={field.label}
                value={item[field.key]}
                multiline={field.multiline}
                options={field.options}
                onChange={(value) => onChange(rows.map((row, rowIndex) => rowIndex === index ? { ...row, [field.key]: value } : row))}
              />
            </div>
          ))}
          <div className="sm:col-span-2">
            <Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => onChange(rows.filter((_, rowIndex) => rowIndex !== index))}>
              <Trash2 className="mr-2 h-4 w-4" />Remove
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function cloneContent(content) {
  return JSON.parse(JSON.stringify(content));
}

export default function AdminSiteContent() {
  const content = useSiteContent();
  const [draft, setDraft] = useState(() => cloneContent(content));
  const [section, setSection] = useState("home");
  const [page, setPage] = useState("/about");
  const [legalPage, setLegalPage] = useState("terms");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => setDraft(cloneContent(content)), [content]);

  function update(path, value) {
    setDraft((current) => {
      const next = cloneContent(current);
      let target = next;
      for (const key of path.slice(0, -1)) {
        if (!target[key] || typeof target[key] !== "object") target[key] = {};
        target = target[key];
      }
      target[path[path.length - 1]] = value;
      return next;
    });
  }

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      await saveSiteContent(draft);
      setMessage("Public content saved.");
    } catch (error) {
      setMessage(error.message || "Could not save content.");
    } finally {
      setSaving(false);
    }
  }

  const selectedHeader = draft.pageHeaders?.[page] || {};

  return (
    <section className="grid min-w-0 gap-4 xl:grid-cols-[13rem_minmax(0,1fr)]" aria-label="Site content editor">
      <Card className="h-fit min-w-0">
        <CardHeader className="pb-3"><CardTitle className="text-base">Content areas</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-1 xl:grid-cols-1">
          {editorSections.map(([id, label]) => (
            <Button key={id} type="button" size="sm" variant={section === id ? "default" : "ghost"} className="justify-start" onClick={() => { setSection(id); setMessage(""); }}>{label}</Button>
          ))}
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base sm:text-lg">{editorSections.find(([id]) => id === section)?.[1]}</CardTitle>
          <Button onClick={save} disabled={saving}>{saving ? "Saving…" : <><Check className="mr-2 h-4 w-4" />Save changes</>}</Button>
        </CardHeader>
        <CardContent className="min-w-0 space-y-5">
          {message && <p role="status" aria-live="polite" className="rounded-md border bg-muted px-3 py-2 text-sm">{message}</p>}

          {section === "home" && (
            <div className="space-y-6">
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <EditorField label="Hero eyebrow" value={draft.home.hero.eyebrow} onChange={(value) => update(["home", "hero", "eyebrow"], value)} />
                <EditorField label="Headline lead" value={draft.home.hero.lead} onChange={(value) => update(["home", "hero", "lead"], value)} />
                <EditorField label="Highlighted word" value={draft.home.hero.accent} onChange={(value) => update(["home", "hero", "accent"], value)} />
                <EditorField label="Headline second line" value={draft.home.hero.subline} onChange={(value) => update(["home", "hero", "subline"], value)} />
                <EditorField label="Second highlighted word" value={draft.home.hero.closing} onChange={(value) => update(["home", "hero", "closing"], value)} />
                <EditorField label="Primary button" value={draft.home.hero.primaryCta} onChange={(value) => update(["home", "hero", "primaryCta"], value)} />
                <EditorField label="Secondary button" value={draft.home.hero.secondaryCta} onChange={(value) => update(["home", "hero", "secondaryCta"], value)} />
                <EditorField label="Popular searches" value={draft.home.hero.popularSearches} onChange={(value) => update(["home", "hero", "popularSearches"], value)} />
                <div className="sm:col-span-2"><EditorField label="Hero description" multiline value={draft.home.hero.description} onChange={(value) => update(["home", "hero", "description"], value)} /></div>
                <div className="sm:col-span-2"><EditorField label="Application note" multiline value={draft.home.hero.disclaimer} onChange={(value) => update(["home", "hero", "disclaimer"], value)} /></div>
              </div>
              <div className="grid min-w-0 gap-3 border-t pt-5 sm:grid-cols-2">
                <EditorField label="Categories eyebrow" value={draft.home.categories.eyebrow} onChange={(value) => update(["home", "categories", "eyebrow"], value)} />
                <EditorField label="Categories heading" value={draft.home.categories.title} onChange={(value) => update(["home", "categories", "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Categories description" multiline value={draft.home.categories.description} onChange={(value) => update(["home", "categories", "description"], value)} /></div>
                <EditorField label="Process eyebrow" value={draft.home.steps.eyebrow} onChange={(value) => update(["home", "steps", "eyebrow"], value)} />
                <EditorField label="Process heading" value={draft.home.steps.title} onChange={(value) => update(["home", "steps", "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Process description" multiline value={draft.home.steps.description} onChange={(value) => update(["home", "steps", "description"], value)} /></div>
                <EditorField label="Company strip eyebrow" value={draft.home.companies.eyebrow} onChange={(value) => update(["home", "companies", "eyebrow"], value)} />
                <EditorField label="Company strip heading" value={draft.home.companies.title} onChange={(value) => update(["home", "companies", "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Company strip description" multiline value={draft.home.companies.description} onChange={(value) => update(["home", "companies", "description"], value)} /></div>
                <EditorField label="Employer callout eyebrow" value={draft.home.recruiter.eyebrow} onChange={(value) => update(["home", "recruiter", "eyebrow"], value)} />
                <EditorField label="Employer callout heading" value={draft.home.recruiter.title} onChange={(value) => update(["home", "recruiter", "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Employer callout description" multiline value={draft.home.recruiter.description} onChange={(value) => update(["home", "recruiter", "description"], value)} /></div>
                <div className="sm:col-span-2"><EditorField label="Employer callout points (one per line)" multiline value={draft.home.recruiter.points.join("\n")} onChange={(value) => update(["home", "recruiter", "points"], value.split("\n").map((item) => item.trim()).filter(Boolean))} /></div>
                <EditorField label="Employer primary button" value={draft.home.recruiter.primaryCta} onChange={(value) => update(["home", "recruiter", "primaryCta"], value)} />
                <EditorField label="Employer secondary button" value={draft.home.recruiter.secondaryCta} onChange={(value) => update(["home", "recruiter", "secondaryCta"], value)} />
                <EditorField label="Featured jobs eyebrow" value={draft.home.featured.eyebrow} onChange={(value) => update(["home", "featured", "eyebrow"], value)} />
                <EditorField label="Featured jobs heading" value={draft.home.featured.title} onChange={(value) => update(["home", "featured", "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Featured jobs description" multiline value={draft.home.featured.description} onChange={(value) => update(["home", "featured", "description"], value)} /></div>
                <EditorField label="Featured jobs button" value={draft.home.featured.buttonLabel} onChange={(value) => update(["home", "featured", "buttonLabel"], value)} />
                {draft.home.stats.map((label, index) => <EditorField key={index} label={`Statistic ${index + 1} label`} value={label} onChange={(value) => update(["home", "stats"], draft.home.stats.map((item, itemIndex) => itemIndex === index ? value : item))} />)}
                <EditorField label="Newsletter eyebrow" value={draft.home.newsletter.eyebrow} onChange={(value) => update(["home", "newsletter", "eyebrow"], value)} />
                <EditorField label="Newsletter heading" value={draft.home.newsletter.title} onChange={(value) => update(["home", "newsletter", "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Newsletter description" multiline value={draft.home.newsletter.description} onChange={(value) => update(["home", "newsletter", "description"], value)} /></div>
                <div className="sm:col-span-2"><EditorField label="Newsletter privacy note" value={draft.home.newsletter.privacyNote} onChange={(value) => update(["home", "newsletter", "privacyNote"], value)} /></div>
              </div>
            </div>
          )}

          {section === "navigation" && (
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              {Object.entries(draft.navigation).map(([key, value]) => <EditorField key={key} label={key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`).replace(/^./, (letter) => letter.toUpperCase())} value={value} onChange={(next) => update(["navigation", key], next)} />)}
            </div>
          )}

          {section === "categories" && (
            <RepeatableEditor
              title="Public categories"
              items={draft.categories}
              onChange={(value) => update(["categories"], value)}
              createItem={() => ({ id: `category-${Date.now()}`, name: "New category", icon: "BriefcaseBusiness", color: categoryColors[0] })}
              emptyMessage="No categories. Add one to show it on public pages and job filters."
              fields={[
                { key: "id", label: "Category slug" },
                { key: "name", label: "Display name" },
                { key: "icon", label: "Lucide icon name" },
                { key: "color", label: "Color", options: categoryColors.map((value) => ({ value, label: value.replaceAll("bg-", "").replaceAll("text-", " / ") })) },
              ]}
            />
          )}

          {section === "employers" && (
            <div className="space-y-4">
              <RepeatableEditor title="Employer steps" items={draft.employers.steps} onChange={(value) => update(["employers", "steps"], value)} createItem={() => ({ icon: "Circle", title: "New step", body: "Describe this step." })} emptyMessage="No employer steps." fields={[{ key: "icon", label: "Lucide icon name" }, { key: "title", label: "Title" }, { key: "body", label: "Description", multiline: true, fullWidth: true }]} />
              <EditorField label="Employer note" multiline value={draft.employers.notice} onChange={(value) => update(["employers", "notice"], value)} />
            </div>
          )}

          {section === "locations" && (
            <EditorField label="Public locations (one per line)" multiline value={draft.locations.join("\n")} onChange={(value) => update(["locations"], value.split("\n").map((item) => item.trim()).filter(Boolean))} />
          )}

          {section === "faqs" && (
            <RepeatableEditor title="Frequently asked questions" items={draft.faqs} onChange={(value) => update(["faqs"], value)} createItem={() => ({ q: "New question", a: "Answer" })} emptyMessage="No FAQ entries." fields={[{ key: "q", label: "Question" }, { key: "a", label: "Answer", multiline: true, fullWidth: true }]} />
          )}

          {section === "testimonials" && (
            <RepeatableEditor title="Homepage process cards" items={draft.testimonials} onChange={(value) => update(["testimonials"], value)} createItem={() => ({ id: `step-${Date.now()}`, name: "New step", role: "Step detail", quote: "Describe this step.", avatar: "07", color: "bg-blue-600" })} emptyMessage="No process cards." fields={[{ key: "name", label: "Card title" }, { key: "role", label: "Card subtitle" }, { key: "quote", label: "Description", multiline: true, fullWidth: true }, { key: "avatar", label: "Badge text" }]} />
          )}

          {section === "about" && (
            <div className="space-y-6">
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                {[["introEyebrow", "Intro eyebrow"], ["introTitle", "Intro heading"], ["valuesEyebrow", "Values eyebrow"], ["valuesTitle", "Values heading"], ["stepsEyebrow", "Steps eyebrow"], ["stepsTitle", "Steps heading"], ["ctaTitle", "Call-to-action heading"], ["ctaDescription", "Call-to-action description"]].map(([key, label]) => <EditorField key={key} label={label} value={draft.about[key]} onChange={(value) => update(["about", key], value)} />)}
                {draft.about.introParagraphs.map((paragraph, index) => <div key={index} className="sm:col-span-2"><EditorField label={`Intro paragraph ${index + 1}`} multiline value={paragraph} onChange={(value) => update(["about", "introParagraphs"], draft.about.introParagraphs.map((item, itemIndex) => itemIndex === index ? value : item))} /></div>)}
              </div>
              <RepeatableEditor title="About values" items={draft.about.values} onChange={(value) => update(["about", "values"], value)} createItem={() => ({ icon: "Circle", title: "New value", body: "Describe this value." })} emptyMessage="No value cards." fields={[{ key: "icon", label: "Lucide icon name" }, { key: "title", label: "Title" }, { key: "body", label: "Description", multiline: true, fullWidth: true }]} />
              <RepeatableEditor title="About steps" items={draft.about.steps} onChange={(value) => update(["about", "steps"], value)} createItem={() => ({ num: "05", title: "New step", body: "Describe this step." })} emptyMessage="No steps." fields={[{ key: "num", label: "Step number" }, { key: "title", label: "Title" }, { key: "body", label: "Description", multiline: true, fullWidth: true }]} />
            </div>
          )}

          {section === "pageHeaders" && (
            <div className="space-y-4">
              <label className="flex max-w-sm flex-col gap-1.5 text-sm font-medium"><span>Public page</span><select value={page} onChange={(event) => setPage(event.target.value)} className={inputClassName}>{pageOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                <EditorField label="Eyebrow override" value={selectedHeader.eyebrow} onChange={(value) => update(["pageHeaders", page, "eyebrow"], value)} />
                <EditorField label="Page heading override" value={selectedHeader.title} onChange={(value) => update(["pageHeaders", page, "title"], value)} />
                <div className="sm:col-span-2"><EditorField label="Subtitle override" multiline value={selectedHeader.subtitle} onChange={(value) => update(["pageHeaders", page, "subtitle"], value)} /></div>
              </div>
            </div>
          )}

          {section === "legal" && (
            <div className="space-y-5">
              <label className="flex max-w-sm flex-col gap-1.5 text-sm font-medium"><span>Legal page</span><select value={legalPage} onChange={(event) => setLegalPage(event.target.value)} className={inputClassName}><option value="terms">Terms of Service</option><option value="privacy">Privacy Policy</option><option value="cookies">Cookies and browser storage</option></select></label>
              <EditorField label="Page introduction" multiline value={draft.legal[legalPage].intro} onChange={(value) => update(["legal", legalPage, "intro"], value)} />
              <RepeatableEditor title="Page sections" items={draft.legal[legalPage].sections} onChange={(value) => update(["legal", legalPage, "sections"], value)} createItem={() => ({ title: "New section", body: "Section content." })} emptyMessage="No page sections." fields={[{ key: "title", label: "Heading" }, { key: "body", label: "Content", multiline: true, fullWidth: true }]} />
              {legalPage === "cookies" && <RepeatableEditor title="Cookie and browser-storage inventory" items={draft.legal.cookies.inventory} onChange={(value) => update(["legal", "cookies", "inventory"], value)} createItem={() => ({ name: "New item", purpose: "Purpose", duration: "Duration", type: "Browser storage" })} emptyMessage="No inventory entries." fields={[{ key: "name", label: "Name" }, { key: "type", label: "Type" }, { key: "purpose", label: "Purpose", multiline: true }, { key: "duration", label: "Duration" }]} />}
            </div>
          )}

          {section === "footer" && (
            <div className="space-y-5">
              <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><EditorField label="Footer description" multiline value={draft.footer.description} onChange={(value) => update(["footer", "description"], value)} /></div>
              <EditorField label="Location" value={draft.footer.location} onChange={(value) => update(["footer", "location"], value)} />
              <EditorField label="Contact email" value={draft.footer.email} onChange={(value) => update(["footer", "email"], value)} />
              <EditorField label="Phone text" value={draft.footer.phone} onChange={(value) => update(["footer", "phone"], value)} />
              <EditorField label="Newsletter heading" value={draft.footer.newsletterTitle} onChange={(value) => update(["footer", "newsletterTitle"], value)} />
              <div className="sm:col-span-2"><EditorField label="Newsletter description" multiline value={draft.footer.newsletterDescription} onChange={(value) => update(["footer", "newsletterDescription"], value)} /></div>
              </div>
              <div className="space-y-3 border-t pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">Footer link groups</h3><Button type="button" size="sm" variant="outline" onClick={() => update(["footer", "sections"], [...draft.footer.sections, { title: "New group", links: [] }])}><Plus className="mr-2 h-4 w-4" />Add group</Button></div>
                {draft.footer.sections.map((group, groupIndex) => (
                  <div key={`${group.title}-${groupIndex}`} className="space-y-3 rounded-md border p-3 sm:p-4">
                    <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><EditorField label="Group heading" value={group.title} onChange={(value) => update(["footer", "sections"], draft.footer.sections.map((item, index) => index === groupIndex ? { ...item, title: value } : item))} /></div><Button type="button" variant="ghost" size="icon" aria-label={`Remove ${group.title} footer group`} onClick={() => update(["footer", "sections"], draft.footer.sections.filter((_, index) => index !== groupIndex))}><Trash2 className="h-4 w-4" /></Button></div>
                    {group.links.map((link, linkIndex) => (
                      <div key={`${link.href}-${linkIndex}`} className="grid min-w-0 gap-2 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                        <EditorField label="Link label" value={link.label} onChange={(value) => update(["footer", "sections"], draft.footer.sections.map((item, index) => index === groupIndex ? { ...item, links: item.links.map((entry, entryIndex) => entryIndex === linkIndex ? { ...entry, label: value } : entry) } : item))} />
                        <EditorField label="Local path" value={link.href} onChange={(value) => update(["footer", "sections"], draft.footer.sections.map((item, index) => index === groupIndex ? { ...item, links: item.links.map((entry, entryIndex) => entryIndex === linkIndex ? { ...entry, href: value } : entry) } : item))} />
                        <Button type="button" variant="ghost" size="icon" aria-label="Remove footer link" onClick={() => update(["footer", "sections"], draft.footer.sections.map((item, index) => index === groupIndex ? { ...item, links: item.links.filter((_, entryIndex) => entryIndex !== linkIndex) } : item))}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    ))}
                    <Button type="button" size="sm" variant="outline" onClick={() => update(["footer", "sections"], draft.footer.sections.map((item, index) => index === groupIndex ? { ...item, links: [...item.links, { label: "New link", href: "/" }] } : item))}><Plus className="mr-2 h-4 w-4" />Add link</Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}