"use client";

import { useState } from "react";
import { useToast } from "./Toast";

const landingInput =
  "w-full rounded border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/30 transition-all focus:border-[#ff4000] focus:outline-none focus:ring-1 focus:ring-[#ff4000]/50";

export interface ContactFormProps {
  variant?: "default" | "landing";
}

export function ContactForm({ variant = "default" }: ContactFormProps) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const isLanding = variant === "landing";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          _honeypot: honeypot,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Sent.");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        toast.error(data.error ?? "Something went wrong.");
      }
    } catch {
      toast.error("Could not send. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = isLanding ? landingInput : "input-appearance mt-1";
  const labelClass = isLanding
    ? "block text-xs font-medium text-white/50 mb-1"
    : "block text-sm font-medium text-text-secondary";

  return (
    <form onSubmit={handleSubmit} className={isLanding ? "space-y-5" : "mx-auto max-w-md space-y-4"}>
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />
      <div>
        <label htmlFor="contact-name" className={labelClass}>
          Name
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
          className={isLanding ? inputClass : "input-appearance mt-1"}
          placeholder="Your name"
        />
      </div>
      <div>
        <label htmlFor="contact-email" className={labelClass}>
          Email
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className={isLanding ? inputClass : "input-appearance mt-1"}
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="contact-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          maxLength={2000}
          rows={4}
          className={`${isLanding ? inputClass : "input-appearance mt-1"} resize-y`}
          placeholder="Your message"
        />
        {!isLanding && (
          <p className="mt-1 text-xs text-text-secondary">Max 2000 characters. Submitted over HTTPS.</p>
        )}
      </div>
      <button
        type="submit"
        disabled={loading}
        className={
          isLanding
            ? "w-full rounded border border-[#ff4000] bg-[#ff4000] py-2.5 text-sm font-medium text-white transition-all hover:shadow-[0_0_20px_rgba(255,64,0,0.3)] disabled:opacity-50"
            : "btn-primary w-full"
        }
      >
        {loading ? "Sending…" : "Send"}
      </button>
    </form>
  );
}
