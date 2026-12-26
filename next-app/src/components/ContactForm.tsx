"use client";

import { useRef, useState, type FormEvent } from "react";
import { profile } from "@/content/portfolio";
import { projectEnquiry, send, validate, type Field, type Values } from "@/lib/contact";

const fields: { name: Field; label: string; type?: string; autoComplete?: string; required?: boolean }[] = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", required: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", required: true },
  { name: "phone", label: "Mobile number (optional)", type: "tel", autoComplete: "tel" },
  { name: "message", label: "Message", required: true },
];

/** With `enquiry`, the message starts with the questions for a new project. */
export function ContactForm({ enquiry = false }: { enquiry?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>({ name: "", email: "", phone: "", message: enquiry ? projectEnquiry : "" });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const change = (name: Field, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) setErrors({ ...errors, [name]: validate(next)[name] });
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const problems = validate(values);
    setErrors(problems);
    const first = fields.find((f) => problems[f.name]);
    if (first) {
      form.current!.querySelector<HTMLElement>(`[name=${first.name}]`)!.focus();
      return;
    }
    /* Only bots fill in the hidden field. */
    if (new FormData(e.currentTarget).get("_gotcha")) return setStatus("sent");
    setStatus("sending");
    try {
      await send(values);
      setStatus("sent");
      setValues({ name: "", email: "", phone: "", message: "" });
    } catch {
      setStatus("failed");
    }
  };

  return (
    <form ref={form} className="contact-form" noValidate onSubmit={submit}>
      {fields.map(({ name, label, type, autoComplete, required }) => {
        const shared = {
          id: `f-${name}`, name, required, value: values[name], "aria-invalid": !!errors[name], "aria-describedby": `e-${name}`,
          onChange: (e: { target: { value: string } }) => change(name, e.target.value),
        };
        return (
          <div key={name} className="field">
            <label htmlFor={`f-${name}`}>{label}</label>
            {name === "message" ? <textarea {...shared} rows={enquiry ? 8 : 5} /> : <input {...shared} type={type} autoComplete={autoComplete} />}
            <p className="err" id={`e-${name}`}>{errors[name]}</p>
          </div>
        );
      })}
      <input className="trap" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="b submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending" : status === "failed" ? "Try again" : "Send message"}</button>
      <p className="status" data-kind={status} role="status">
        {status === "sent" && "Your message was sent. I will reply by email."}
        {status === "failed" && <>The message was not sent. Your text is still here, so you can try again or write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.</>}
      </p>
    </form>
  );
}
