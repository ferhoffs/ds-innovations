"use client";
import { useState } from "react";
import { allServices, site } from "@/content";

type Errors = Partial<Record<"name" | "reach" | "vehicle", string>>;

/** No backend yet: the form writes the email for the visitor and opens their mail app. */
export function QuoteForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState("");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? "").trim();
    const er: Errors = {};
    if (!v("name")) er.name = "Tell us your name.";
    const reach = v("reach");
    if (!/^\S+@\S+\.\S+$/.test(reach) && reach.replace(/\D/g, "").length < 10) er.reach = "Enter a phone number with area code, or an email address.";
    if (!v("vehicle")) er.vehicle = "Tell us which vehicle this is for.";
    setErrors(er);
    const bad = Object.keys(er)[0];
    if (bad) {
      form.querySelector<HTMLElement>(`[name=${bad}]`)?.focus();
      return;
    }
    const body = [`Name: ${v("name")}`, `Contact: ${reach}`, `Vehicle: ${v("vehicle")}`, `Interested in: ${d.getAll("service").join(", ") || "Not sure yet"}`, "", v("notes")].join("\n");
    const href = `mailto:${site.contact.email}?subject=${encodeURIComponent(`Build request: ${v("vehicle")}`)}&body=${encodeURIComponent(body)}`;
    setSent(href);
    window.location.href = href;
  };

  const field = (name: keyof Errors, label: string, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={name} className="mb-2 block">{label}</label>
      <input id={name} name={name} className="field" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-e` : undefined} {...extra} />
      {errors[name] && <p id={`${name}-e`} className="mt-2 text-[#ff9478]">{errors[name]}</p>}
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className="grid gap-7">
      <div className="grid gap-7 md:grid-cols-2">
        {field("name", "Name", { autoComplete: "name" })}
        {field("reach", "Phone or email", { autoComplete: "tel" })}
      </div>
      {field("vehicle", "Vehicle", { placeholder: "Year, make and model" })}
      <fieldset>
        <legend className="mb-3">What are you after?</legend>
        <div className="flex flex-wrap gap-2.5">
          {[...allServices.map((s) => s.name), "Something else"].map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="checkbox" name="service" value={n} className="peer sr-only" />
              <span className="flex min-h-12 items-center rounded-full border border-[#5b4238] bg-[#292625] px-5 transition-colors peer-checked:border-ember peer-checked:bg-ember peer-checked:text-[#170500] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-gold hover:border-[#a2715b]">{n}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="notes" className="mb-2 block">Notes</label>
        <textarea id="notes" name="notes" rows={5} className="field" placeholder="What is in the car now, and what would you change first?" />
      </div>
      <div>
        <button type="submit" className="btn btn-hot">Write the email</button>
        <p className="mt-4 text-ash" role="status">
          {sent ? <>Your mail app should be open with everything filled in. If not, <a href={sent} className="link link-on text-bone">open it again</a> or call {site.contact.phone}.</> : "This opens your mail app with your request filled in, ready to send."}
        </p>
      </div>
    </form>
  );
}
