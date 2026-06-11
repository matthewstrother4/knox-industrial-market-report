"use client";

import { useState } from "react";
import { config } from "@/config";

type Fields = {
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  sf: string;
  type: string;
  interest: string;
  notes: string;
};

const EMPTY: Fields = {
  name: "",
  company: "",
  email: "",
  phone: "",
  address: "",
  sf: "",
  type: "Warehouse",
  interest: "Just curious",
  notes: "",
};

const TYPES = ["Warehouse", "Flex", "Land", "Other"];
const INTERESTS = ["Sell", "Lease", "Just curious"];

const inputClass =
  "w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-orange focus:ring-1 focus:ring-orange";
const labelClass = "mb-1 block text-xs font-medium text-slate-600";

export function ValuationForm() {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  );

  function set<K extends keyof Fields>(key: K, value: string) {
    setF((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof Fields, string>> = {};
    if (!f.name.trim()) next.name = "Please enter your name.";
    if (!f.email.trim()) next.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))
      next.email = "That doesn't look like a valid email.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    if (!validate()) return;
    setStatus("sending");
    try {
      const res = await fetch(config.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...f,
          _subject: `Valuation request — ${f.name}`,
          source: config.reportTitle,
        }),
      });
      if (!res.ok) throw new Error(`Bad response: ${res.status}`);
      setStatus("done");
      setF(EMPTY);
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-8 text-center">
        <div className="text-lg font-semibold text-emerald-800">
          Thank you — we&apos;ll be in touch.
        </div>
        <p className="mx-auto mt-2 max-w-md text-sm text-emerald-700">
          Your request reached the {config.teamName}. We&apos;ll run a
          no-obligation evaluation and follow up shortly.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 text-sm font-medium text-emerald-800 underline underline-offset-2"
        >
          Submit another
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="v-name">
            Name *
          </label>
          <input
            id="v-name"
            className={inputClass}
            value={f.name}
            onChange={(e) => set("name", e.target.value)}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600">{errors.name}</p>
          )}
        </div>
        <div>
          <label className={labelClass} htmlFor="v-company">
            Company
          </label>
          <input
            id="v-company"
            className={inputClass}
            value={f.company}
            onChange={(e) => set("company", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="v-email">
            Email *
          </label>
          <input
            id="v-email"
            type="email"
            className={inputClass}
            value={f.email}
            onChange={(e) => set("email", e.target.value)}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email}</p>
          )}
        </div>
        <div>
          <label className={labelClass} htmlFor="v-phone">
            Phone
          </label>
          <input
            id="v-phone"
            type="tel"
            className={inputClass}
            value={f.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="v-address">
            Property Address
          </label>
          <input
            id="v-address"
            className={inputClass}
            value={f.address}
            onChange={(e) => set("address", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="v-sf">
            Approx. SF
          </label>
          <input
            id="v-sf"
            inputMode="numeric"
            className={inputClass}
            value={f.sf}
            onChange={(e) => set("sf", e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass} htmlFor="v-type">
            Type
          </label>
          <select
            id="v-type"
            className={inputClass}
            value={f.type}
            onChange={(e) => set("type", e.target.value)}
          >
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="v-interest">
            Interest
          </label>
          <select
            id="v-interest"
            className={inputClass}
            value={f.interest}
            onChange={(e) => set("interest", e.target.value)}
          >
            {INTERESTS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="v-notes">
            Notes
          </label>
          <textarea
            id="v-notes"
            rows={3}
            className={inputClass}
            value={f.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
      </div>

      {status === "error" && (
        <p className="mt-4 text-sm text-red-600">
          Something went wrong sending your request. Please email us directly at{" "}
          <a
            className="underline"
            href={`mailto:${config.contacts[0].email}`}
          >
            {config.contacts[0].email}
          </a>
          .
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={status === "sending"}
        className="mt-6 inline-flex items-center justify-center rounded-md bg-orange px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange/90 disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Request Evaluation"}
      </button>
    </div>
  );
}
