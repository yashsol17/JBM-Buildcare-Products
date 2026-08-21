"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Mail, MapPin, Phone, ReceiptText } from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  COMPANY,
  MAP_DIRECTIONS_URL,
  MAP_EMBED_URL,
} from "@/lib/company";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/context/AuthContext";
import { submitContact } from "@/features/contact/api/contact.api";
import { ApiError } from "@/lib/api";

export default function ContactPage() {
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Seed the form once auth resolves — a useState initializer would miss
    // this on a fresh page load, since AuthContext's fetch is still pending
    // at first render. Guarded so it never overwrites something the user
    // already typed while waiting.
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName((prev) => prev || `${user.firstName} ${user.lastName}`);
    setEmail((prev) => prev || user.email);
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await submitContact({
        name,
        email,
        phone: phone || undefined,
        subject,
        message,
      });
      setSuccess(res.message);
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-[#214B8F]">Contact Us</h1>
      <p className="mt-2 text-slate-500">
        Questions about a product, an order, or a bulk purchase? Reach out and
        we&apos;ll get back to you.
      </p>

      {/* Map alongside the contact details, so a visitor can see where we are
          and how to reach us without scrolling between the two. */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200">
          <iframe
            src={MAP_EMBED_URL}
            title={`Map showing ${COMPANY.name}, ${COMPANY.addressLine1}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-[320px] w-full border-0 lg:h-full lg:min-h-[380px]"
          />
        </div>

        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-[#214B8F]/[0.08] p-2.5 text-[#214B8F]">
              <Phone className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800">Phone</p>
              <a
                href={COMPANY.phoneHref}
                className="text-sm text-slate-600 hover:text-[#214B8F] hover:underline"
              >
                {COMPANY.phoneDisplay}
              </a>
              <p className="mt-0.5 text-xs text-slate-400">
                Mon to Sat, for orders and product guidance
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-[#214B8F]/[0.08] p-2.5 text-[#214B8F]">
              <Mail className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800">Email</p>
              <a
                href={COMPANY.emailHref}
                className="break-all text-sm text-slate-600 hover:text-[#214B8F] hover:underline"
              >
                {COMPANY.emailDisplay}
              </a>
              <p className="mt-0.5 text-xs text-slate-400">
                Send drawings, quantities or bulk enquiries
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-[#214B8F]/[0.08] p-2.5 text-[#214B8F]">
              <MapPin className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800">Address</p>
              <p className="text-sm text-slate-600">{COMPANY.addressLine1}</p>
              <p className="text-sm text-slate-600">{COMPANY.addressLine2}</p>
              <a
                href={MAP_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#214B8F] hover:underline"
              >
                Get directions <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-[#214B8F]/[0.08] p-2.5 text-[#214B8F]">
              <ReceiptText className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800">GSTIN</p>
              <p className="text-sm text-slate-600">{COMPANY.gstin}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold text-slate-800">Send us a message</h2>
        <Card className="mt-4 rounded-2xl border border-slate-200 p-6">
          {success && (
            <p className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
              {success}
            </p>
          )}
          {error && (
            <p className="mb-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="subject">Subject</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={5}
                className="rounded-xl"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-[#214B8F] hover:bg-[#173A70] sm:w-auto sm:px-8"
            >
              {submitting ? "Sending..." : "Send Message"}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
