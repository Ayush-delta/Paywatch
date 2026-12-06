"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Search,
  ChevronDown,
  Mail,
  Send,
  MessageSquare,
  ExternalLink,
  CheckCircle2,
  X,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/settings/Toast";
import { settingsService } from "@/lib/services/settings.service";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const FAQS: FAQItem[] = [
  {
    id: "add-sub",
    category: "Subscriptions",
    question: "How do I add a subscription?",
    answer:
      "You can add subscriptions either automatically by connecting a bank account or card in Linked Accounts, or manually from the Subscriptions dashboard page by clicking '+ Add Subscription' and filling in the merchant, amount, billing cycle, and next payment date.",
  },
  {
    id: "detect-sub",
    category: "Intelligence",
    question: "How does Paywatch detect subscriptions?",
    answer:
      "Paywatch uses transaction pattern recognition algorithms to analyze merchant descriptors, regular billing cadences (e.g. every 30 days or annually), and typical recurring charges from your connected institutions.",
  },
  {
    id: "reminders-work",
    category: "Notifications",
    question: "How do renewal reminders work?",
    answer:
      "Under Notification Settings, you can configure alerts to fire 7 days, 5 days, 2 days, or 1 day before an upcoming payment date. Notifications are delivered via email or in-app badges.",
  },
  {
    id: "connect-acc",
    category: "Linked Accounts",
    question: "How do I connect an account?",
    answer:
      "Go to Settings > Linked Accounts and click '+ Connect account'. Select your banking provider and authenticate through our secure, encrypted aggregator. Paywatch never receives or stores your bank login passwords.",
  },
  {
    id: "disconnect-acc",
    category: "Linked Accounts",
    question: "How do I disconnect an account?",
    answer:
      "Navigate to Settings > Linked Accounts, locate the bank or card you wish to remove, click the three-dots action menu [•••], and select 'Disconnect account'. Confirm the dialog to immediately stop data synchronization.",
  },
  {
    id: "privacy-policy",
    category: "Security",
    question: "Can I export or delete my data?",
    answer:
      "Yes. Under Settings > Privacy, you can download a complete archive of your stored subscriptions and transactions, or request permanent deletion of your account and personal records.",
  },
];

export default function SupportPage() {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>("add-sub");

  // Contact Support Dialog
  const [showContactModal, setShowContactModal] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredFaqs = FAQS.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleFaq = (id: string) => {
    setOpenFaqId(openFaqId === id ? null : id);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      showToast("Please provide both a subject and message", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await settingsService.submitSupportTicket({
        subject: subject.trim(),
        message: message.trim(),
      });
      setShowContactModal(false);
      setSubject("");
      setMessage("");
      showToast(
        `${res.message} (Ref: ${res.ticketId})`,
        "success"
      );
    } catch (err: any) {
      showToast(
        err.response?.data?.error || err.message || "Failed to submit support inquiry",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="pw-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Help & Support Center
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Search common questions or contact the Paywatch team for assistance.
          </p>
        </div>
        <button
          onClick={() => setShowContactModal(true)}
          className="pw-button-primary text-xs inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Mail size={13} />
          <span>Contact support</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search help articles, topics, or FAQs..."
          className="pw-input !pl-10"
        />
        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none"
          aria-hidden="true"
        />
      </div>

      {/* FAQs Accordion */}
      <div className="pw-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            Frequently Asked Questions
          </h3>
          <span className="text-[11px] text-[var(--text-muted)]">
            {filteredFaqs.length} {filteredFaqs.length === 1 ? "article" : "articles"}
          </span>
        </div>

        {filteredFaqs.length > 0 ? (
          <div className="divide-y divide-[var(--border)]">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-3.5">
                  <button
                    onClick={() => toggleFaq(faq.id)}
                    className="flex w-full items-center justify-between text-left gap-4 group"
                    aria-expanded={isOpen}
                  >
                    <span className="text-xs font-bold text-[var(--text-primary)] group-hover:text-blue-600 transition">
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={15}
                      className={`text-[var(--text-muted)] transition-transform duration-200 shrink-0 ${
                        isOpen ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="pt-2.5 pr-6 animate-in fade-in duration-150">
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center space-y-2">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              No matching questions found
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Try searching with different keywords or contact our team directly.
            </p>
          </div>
        )}
      </div>

      {/* Support Contact Box */}
      <div className="pw-card p-6 bg-[var(--surface-secondary)] border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-[var(--text-primary)]">
            Need hands-on help?
          </h4>
          <p className="text-xs text-[var(--text-muted)]">
            Email us directly at{" "}
            <a
              href="mailto:support@paywatch.local"
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              support@paywatch.local
            </a>
            . We typically respond within 24 business hours.
          </p>
        </div>
        <button
          onClick={() => setShowContactModal(true)}
          className="pw-button-secondary text-xs shrink-0 self-start sm:self-auto"
        >
          Send a message
        </button>
      </div>

      {/* Contact Support Modal */}
      {showContactModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setShowContactModal(false)}
        >
          <div className="pw-card max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 id="contact-modal-title" className="text-sm font-bold text-[var(--text-primary)]">
                Contact Paywatch Support
              </h3>
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] transition"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Question regarding linked bank account"
                  className="pw-input"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your issue or feedback in detail..."
                  className="pw-input resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="pw-button-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="pw-button-primary text-xs inline-flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Send size={13} />
                  )}
                  <span>Submit ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
