"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 h-[72px] transition-all duration-200 ${
        scrolled
          ? "border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-md shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-5 md:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white font-bold text-sm shadow-sm">
            P
          </div>
          <span className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            Paywatch
          </span>
        </Link>

        {/* Center Links */}
        <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--text-secondary)] md:flex">
          <a
            href="#features"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            How it works
          </a>
          <a
            href="#security"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Security
          </a>
          <a
            href="#pricing"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Pricing
          </a>
          <a
            href="#faq"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            FAQ
          </a>
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden items-center gap-4 md:flex">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="pw-button-primary"
            >
              <span>Open dashboard</span>
              <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="pw-button-primary"
              >
                <span>Get started</span>
                <ArrowRight size={14} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-primary)] md:hidden"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-[var(--border)] bg-[var(--surface)] px-6 py-5 shadow-lg md:hidden">
          <nav className="flex flex-col gap-4 text-sm font-medium text-[var(--text-secondary)]">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[var(--text-primary)]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[var(--text-primary)]"
            >
              How it works
            </a>
            <a
              href="#security"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[var(--text-primary)]"
            >
              Security
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[var(--text-primary)]"
            >
              Pricing
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[var(--text-primary)]"
            >
              FAQ
            </a>
            <div className="mt-3 flex flex-col gap-2.5 border-t border-[var(--border)] pt-4">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="pw-button-primary w-full text-center"
                >
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="pw-button-secondary w-full text-center"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="pw-button-primary w-full text-center"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
