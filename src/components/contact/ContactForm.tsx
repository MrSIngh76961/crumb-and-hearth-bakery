"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FormInput } from "@/components/common/FormInput";
import { Button } from "@/components/common/Button";
import { useToast } from "@/context/ToastContext";

interface ContactErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactForm() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("General Inquiry");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    const next: ContactErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!message.trim() || message.trim().length < 10) {
      next.message = "Please share a message of at least 10 characters.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const res = await fetch("/api/v1/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          subject,
          message: message.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast({
          title: "Could not send message",
          description: data?.error?.message || "Please try again.",
          variant: "error",
        });
        return;
      }
      setSubmitted(true);
      showToast({
        title: "Message received",
        description: "Our hospitality team will reply within 24 hours.",
        variant: "success",
      });
    } catch {
      showToast({
        title: "Network error",
        description: "Unable to send inquiry right now.",
        variant: "error",
      });
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#dfd2c1] bg-[#f8f3ea] p-8 text-center shadow-[0_14px_40px_rgba(74,48,39,0.08)] sm:p-10">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#dfd2c1] bg-[#efe5d8] text-[#c7855a]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="font-serif text-2xl text-[#29221f]">
          Thank You, {name}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#6b5850]">
          We&apos;ve received your inquiry regarding{" "}
          <span className="font-medium text-[#29221f]">{subject}</span>. Our
          team at Crumb &amp; Hearth will respond to{" "}
          <span className="font-medium text-[#29221f]">{email}</span> shortly.
        </p>
        <div className="mt-6">
          <Button
            variant="outline"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setEmail("");
              setPhone("");
              setMessage("");
              setErrors({});
            }}
          >
            Send Another Message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-[#dfd2c1] bg-[#f8f3ea] p-6 shadow-[0_14px_40px_rgba(74,48,39,0.08)] sm:p-8"
    >
      <h2 className="font-serif text-2xl text-[#29221f] sm:text-[1.75rem]">
        Send a Note to the Bakehouse
      </h2>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormInput
          id="contact-name"
          label="Full Name"
          required
          placeholder="Your full name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors({ ...errors, name: undefined });
          }}
          error={errors.name}
        />
        <FormInput
          id="contact-email"
          label="Email Address"
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors({ ...errors, email: undefined });
          }}
          error={errors.email}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormInput
          id="contact-phone"
          label="Phone Number"
          type="tel"
          placeholder="+1 (212) 555-0140"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <FormInput
          as="select"
          id="contact-subject"
          label="Inquiry Topic"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        >
          <option value="General Inquiry">General Inquiry</option>
          <option value="Custom Celebration Cake">Custom Celebration Cake</option>
          <option value="Catering & Private Events">
            Catering &amp; Private Events
          </option>
          <option value="Wholesale & Partnerships">
            Wholesale &amp; Partnerships
          </option>
        </FormInput>
      </div>

      <FormInput
        as="textarea"
        id="contact-message"
        label="Your Message"
        required
        placeholder="Tell us about your event, cake request, or question..."
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
          if (errors.message) setErrors({ ...errors, message: undefined });
        }}
        error={errors.message}
      />

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#4a3027] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#f8f3ea] transition-colors hover:bg-[#c7855a] cursor-pointer"
      >
        <span>Send Message</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
