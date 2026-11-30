"use client";
import { useActionState } from "react";
import Link from "next/link";
import type { FormState } from "./actions";

type Field = { name: string; label: string; type?: string; placeholder?: string; autoComplete?: string; defaultValue?: string; readOnly?: boolean };

export function AuthForm({ action, fields, submit, hidden, footer }: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  fields: Field[]; submit: string; hidden?: Record<string, string>;
  footer?: { text: string; href: string; link: string };
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-4" noValidate>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {fields.map((f) => (
        <div key={f.name}>
          <label className="label" htmlFor={f.name}>{f.label}</label>
          <input id={f.name} name={f.name} type={f.type ?? "text"} className={`field ${f.readOnly ? "opacity-70" : ""}`}
            placeholder={f.placeholder} autoComplete={f.autoComplete} defaultValue={f.defaultValue} readOnly={f.readOnly} required />
          {state.fieldErrors?.[f.name] && <p className="mt-1 text-[11px] text-pink-deep">{state.fieldErrors[f.name]}</p>}
        </div>
      ))}
      {state.error && !state.fieldErrors && <p role="alert" className="rounded-xl bg-pink-pale px-3 py-2 text-[12px] text-pink-deep">{state.error}</p>}
      <button type="submit" disabled={pending} className="clay-btn clay-btn-blue flex min-h-[50px] w-full items-center justify-center text-[14px] disabled:opacity-60">
        {pending ? "Memproses…" : submit}
      </button>
      {footer && <p className="text-center text-[12px] text-ink-soft">{footer.text} <Link href={footer.href} className="font-medium text-blue-deep">{footer.link}</Link></p>}
    </form>
  );
}
