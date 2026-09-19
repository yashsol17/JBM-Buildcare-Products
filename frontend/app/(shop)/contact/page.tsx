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
import { useT } from "@/features/i18n/context/LanguageContext";

export default function ContactPage() {
  const t = useT();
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
      <h1 className="text-2xl font-bold text-brand">{t("contact.title")}</h1>
      <p className="mt-2 text-ink-500">
        {t("contact.subtitle")}
      </p>

      {/* Map alongside the contact details, so a visitor can see where we are
          and how to reach us without scrolling between the two. */}
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-ink-200">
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
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-brand-solid/[0.08] p-2.5 text-brand">
              <Phone className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink-800">{t("contact.phone")}</p>
              <a
                href={COMPANY.phoneHref}
                className="text-sm text-ink-600 hover:text-brand hover:underline"
              >
                {COMPANY.phoneDisplay}
              </a>
              <p className="mt-0.5 text-xs text-ink-400">
                {t("contact.phoneHint")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-brand-solid/[0.08] p-2.5 text-brand">
              <Mail className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink-800">{t("contact.email")}</p>
              <a
                href={COMPANY.emailHref}
                className="break-all text-sm text-ink-600 hover:text-brand hover:underline"
              >
                {COMPANY.emailDisplay}
              </a>
              <p className="mt-0.5 text-xs text-ink-400">
                {t("contact.emailHint")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-brand-solid/[0.08] p-2.5 text-brand">
              <MapPin className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink-800">{t("contact.address")}</p>
              <a
                href={MAP_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("contact.getDirections")}: ${COMPANY.addressLine1}, ${COMPANY.addressLine2}`}
                className="block text-sm text-ink-600 underline-offset-4 transition-colors hover:text-brand hover:underline"
              >
                <span className="block">{COMPANY.addressLine1}</span>
                <span className="block">{COMPANY.addressLine2}</span>
              </a>
              <a
                href={MAP_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
              >
                {t("contact.getDirections")} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="mt-0.5 inline-flex shrink-0 rounded-xl bg-brand-solid/[0.08] p-2.5 text-brand">
              <ReceiptText className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink-800">GSTIN</p>
              <p className="text-sm text-ink-600">{COMPANY.gstin}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold text-ink-800">{t("contact.formHeading")}</h2>
        <Card className="mt-4 rounded-2xl border border-ink-200 p-6">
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
                <Label htmlFor="name">{t("contact.yourName")}</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="email">{t("contact.email")}</Label>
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
              <Label htmlFor="phone">{t("contact.phoneOptional")}</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t("auth.phonePlaceholder")}
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="subject">{t("contact.subject")}</Label>
              <Input
                id="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                className="h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="message">{t("contact.message")}</Label>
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
              className="h-11 w-full rounded-xl bg-brand-solid hover:bg-brand-solid-hover sm:w-auto sm:px-8"
            >
              {submitting ? t("contact.sending") : t("contact.send")}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
