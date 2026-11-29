"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  FiHome, 
  FiBookOpen, 
  FiFolder, 
  FiEdit3, 
  FiFileText, 
  FiMenu, 
  FiX, 
  FiGithub 
} from "react-icons/fi";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { name: "หน้าแรก", href: "/", icon: FiHome },
    { name: "บล็อก & บทความ", href: "/#blog", icon: FiBookOpen },
    { name: "ผลงาน", href: "/projects", icon: FiFolder },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        
        {/* Brand */}
        <Link 
          href="/" 
          className="group flex items-center transition"
          aria-label="Kittichai Raksawong Home"
        >
          <span className="font-mono text-sm font-semibold tracking-tight text-slate-800 group-hover:text-sky-600 transition">
            jrKitt<span className="text-sky-600">.dev</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav 
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/80 px-3 py-1 shadow-xs"
        >
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  isActive
                    ? "bg-white text-sky-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                <Icon className="h-3.5 w-3.5 opacity-70" />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Write Blog button (Anytime Anywhere) */}
          <Link
            href="/write"
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-600 transition hover:bg-sky-100"
            title="เขียนบล็อกใหม่ (เขียนได้ทุกที่ทุกเวลา)"
          >
            <FiEdit3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">เขียนบล็อก</span>
          </Link>

          {/* Webring Icon */}
          <a
            href="https://webring.wonderful.software#jrkitt.com"
            target="_blank"
            rel="noopener noreferrer"
            title="วงแหวนเว็บ"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white shadow-xs transition hover:border-slate-300"
          >
            <img
              alt="วงแหวนเว็บ"
              width="18"
              height="18"
              src="https://webring.wonderful.software/webring.black.svg"
            />
          </a>

          {/* GitHub Icon */}
          <a
            href="https://github.com/jrKitt"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub jrKitt"
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-xs transition hover:border-slate-300 hover:text-slate-900"
          >
            <FiGithub className="h-3.5 w-3.5" />
          </a>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-xs transition md:hidden hover:border-slate-300"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <FiX className="h-4 w-4" /> : <FiMenu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mx-auto mt-3 max-w-5xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <Icon className="h-4 w-4 text-sky-600" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
            <Link
              href="/write"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-sky-600 hover:bg-sky-50"
            >
              <FiEdit3 className="h-4 w-4" />
              <span>เขียนบล็อก (Write Post)</span>
            </Link>
            <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-3">
              <a
                href="/cv.html"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-sky-600"
              >
                <FiFileText className="h-3.5 w-3.5 text-sky-600" />
                <span>Resume / CV</span>
              </a>
              <a
                href="https://webring.wonderful.software#jrkitt.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-sky-600"
              >
                <img
                  alt="วงแหวนเว็บ"
                  width="16"
                  height="16"
                  src="https://webring.wonderful.software/webring.black.svg"
                />
                <span>วงแหวนเว็บ</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
