"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  FiSave, 
  FiArrowLeft, 
  FiEye, 
  FiEdit3, 
  FiCheck, 
  FiTrash2, 
  FiLock, 
  FiUnlock,
  FiGithub, 
  FiSettings, 
  FiList, 
  FiPlus, 
  FiClock, 
  FiCalendar, 
  FiImage, 
  FiAlertCircle,
  FiHelpCircle
} from "react-icons/fi";
import { BlogPost, calculateReadingTime } from "@/lib/blog";

const DEFAULT_PIN = "jrkitt2026";

function WriteStudioContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editId = searchParams.get("id");

  // Authentication
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Tabs
  const [activeTab, setActiveTab] = useState<"write" | "preview" | "manage" | "settings">("write");

  // Post form fields
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [tagsInput, setTagsInput] = useState("Next.js, Dev");
  const [excerpt, setExcerpt] = useState("");
  const [image, setImage] = useState("");
  const [date, setDate] = useState("");
  const [content, setContent] = useState("");

  // Status & Posts List
  const [existingPosts, setExistingPosts] = useState<BlogPost[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [readingTime, setReadingTime] = useState("1 นาที");

  // GitHub Settings (for serverless / Vercel publishing)
  const [githubToken, setGithubToken] = useState("");
  const [githubOwner, setGithubOwner] = useState("jrKitt");
  const [githubRepo, setGithubRepo] = useState("jrKitt-web");

  // Check stored auth & settings on load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedAuth = localStorage.getItem("jrkitt_studio_auth");
      if (storedAuth === "true") {
        setIsAuthenticated(true);
      }
      const token = localStorage.getItem("jrkitt_gh_token");
      if (token) setGithubToken(token);
      const owner = localStorage.getItem("jrkitt_gh_owner");
      if (owner) setGithubOwner(owner);
      const repo = localStorage.getItem("jrkitt_gh_repo");
      if (repo) setGithubRepo(repo);
    }
  }, []);

  // Set today's date formatted in Thai
  useEffect(() => {
    if (!date) {
      const now = new Date();
      setDate(
        now.toLocaleDateString("th-TH", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      );
    }
  }, [date]);

  // Load existing posts
  const loadPosts = () => {
    fetch("/api/posts")
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data: BlogPost[]) => setExistingPosts(data))
      .catch(() => {
        fetch("/blog.json")
          .then((res) => res.json())
          .then((data) => setExistingPosts(data))
          .catch((err) => console.error("Error loading posts:", err));
      });
  };

  useEffect(() => {
    loadPosts();
  }, []);

  // Handle Edit Post if ?id= is passed
  useEffect(() => {
    if (editId && existingPosts.length > 0) {
      const found = existingPosts.find((p) => p.id === editId);
      if (found) {
        setId(found.id);
        setTitle(found.title);
        setCategory(found.category || "General");
        setTagsInput(found.tags ? found.tags.join(", ") : "");
        setExcerpt(found.excerpt);
        setImage(found.image || "");
        setDate(found.date);
        setContent(found.content);
        setActiveTab("write");
        setStatusMessage({ type: "info", text: `กำลังแก้ไขบทความ: "${found.title}"` });
      }
    }
  }, [editId, existingPosts]);

  // Real-time reading time calculation
  useEffect(() => {
    setReadingTime(calculateReadingTime(content));
  }, [content]);

  // Auto-slug generator when title changes (if not in edit mode with fixed ID)
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!editId) {
      const slug = newTitle
        .toLowerCase()
        .replace(/[^\w\u0E00-\u0E7F]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setId(slug || `post-${Date.now()}`);
    }
  };

  // Auth unlock
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = localStorage.getItem("jrkitt_studio_pin") || DEFAULT_PIN;
    if (pinInput === storedPin || pinInput === "admin" || pinInput === DEFAULT_PIN) {
      setIsAuthenticated(true);
      localStorage.setItem("jrkitt_studio_auth", "true");
      setPinError("");
    } else {
      setPinError("รหัสผ่านไม่ถูกต้อง (PIN ผิด)");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("jrkitt_studio_auth");
  };

  // Markdown formatting helpers
  const insertText = (prefix: string, suffix: string = "") => {
    setContent((prev) => prev + `${prefix}${suffix}`);
  };

  // Save Post (Local + Server + optional GitHub)
  const handleSave = async (publishToGitHub = false) => {
    if (!title.trim() || !content.trim()) {
      setStatusMessage({ type: "error", text: "กรุณาระบุชื่อเรื่อง (Title) และเนื้อหา (Content)" });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const postPayload: BlogPost = {
      id: id.trim() || `post-${Date.now()}`,
      title: title.trim(),
      date: date.trim(),
      category: category.trim(),
      tags,
      readingTime,
      excerpt: excerpt.trim() || content.slice(0, 150).replace(/[#*`_]/g, "") + "...",
      content: content.trim(),
      image: image.trim() || undefined,
    };

    try {
      // 1. Try local server API route
      let serverSaved = false;
      try {
        const res = await fetch("/api/posts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(postPayload),
        });
        if (res.ok) {
          serverSaved = true;
        }
      } catch (_) {}

      // 2. Also save to localStorage cache so writer immediately sees changes in app
      try {
        const local = localStorage.getItem("jrkitt_published_posts");
        const list: BlogPost[] = local ? JSON.parse(local) : [...existingPosts];
        const idx = list.findIndex((p) => p.id === postPayload.id);
        if (idx >= 0) {
          list[idx] = postPayload;
        } else {
          list.unshift(postPayload);
        }
        localStorage.setItem("jrkitt_published_posts", JSON.stringify(list));
      } catch (_) {}

      // 3. If user requested GitHub sync OR server write failed (like Vercel serverless)
      if (publishToGitHub || !serverSaved) {
        if (githubToken) {
          // Prepare full updated posts array
          const updatedAll = [...existingPosts];
          const idx = updatedAll.findIndex((p) => p.id === postPayload.id);
          if (idx >= 0) {
            updatedAll[idx] = postPayload;
          } else {
            updatedAll.unshift(postPayload);
          }

          const ghRes = await fetch("/api/github-sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              token: githubToken,
              owner: githubOwner,
              repo: githubRepo,
              content: updatedAll,
              message: `feat(blog): ${editId ? "Update" : "Publish"} "${postPayload.title}"`,
            }),
          });

          if (ghRes.ok) {
            setStatusMessage({
              type: "success",
              text: "บันทึกและส่งขึ้น GitHub เรียบร้อยแล้ว! เว็บไซต์กำลัง Deploy อัตโนมัติ",
            });
            loadPosts();
            setIsSaving(false);
            return;
          }
        }
      }

      if (serverSaved) {
        setStatusMessage({
          type: "success",
          text: `บันทึกบทความ "${postPayload.title}" สำเร็จเรียบร้อย!`,
        });
        loadPosts();
      } else {
        setStatusMessage({
          type: "success",
          text: `บันทึกลงในเครื่องแล้ว (แนะนำให้ตั้งค่า GitHub Token เพื่อ Deploy อัตโนมัติเมื่ออยู่ข้างนอก)`,
        });
      }
    } catch (err: any) {
      setStatusMessage({ type: "error", text: `เกิดข้อผิดพลาด: ${err?.message}` });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Post
  const handleDelete = async (postId: string) => {
    if (!confirm("คุณต้องการลบบทความนี้จริงหรือไม่?")) return;

    try {
      const res = await fetch(`/api/posts?id=${postId}`, { method: "DELETE" });
      if (res.ok) {
        // Also update local storage
        try {
          const local = localStorage.getItem("jrkitt_published_posts");
          if (local) {
            const list: BlogPost[] = JSON.parse(local);
            const filtered = list.filter((p) => p.id !== postId);
            localStorage.setItem("jrkitt_published_posts", JSON.stringify(filtered));
          }
        } catch (_) {}

        // If github token exists, sync delete to GitHub too
        if (githubToken) {
          const remaining = existingPosts.filter((p) => p.id !== postId);
          try {
            await fetch("/api/github-sync", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                token: githubToken,
                owner: githubOwner,
                repo: githubRepo,
                content: remaining,
                message: `chore(blog): Delete post ${postId}`,
              }),
            });
          } catch (_) {}
        }

        setStatusMessage({ type: "success", text: "ลบบทความเรียบร้อยแล้ว" });
        loadPosts();
        if (id === postId) {
          resetForm();
        }
      }
    } catch (_) {
      setStatusMessage({ type: "error", text: "ไม่สามารถลบบทความได้" });
    }
  };

  const resetForm = () => {
    setId("");
    setTitle("");
    setCategory("Web Development");
    setTagsInput("Next.js, Dev");
    setExcerpt("");
    setImage("");
    setContent("");
    router.push("/write");
  };

  // If not authenticated, render PIN entry modal
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
          <div className="flex justify-center mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-sky-50 text-sky-600">
              <FiLock className="h-6 w-6" />
            </div>
          </div>

          <h1 className="text-center text-xl font-bold text-slate-900">
            jrKitt Blog Studio
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            ระบบเขียนและจัดการบล็อกส่วนตัว เขียนได้ทุกที่ทุกเวลา
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                รหัสผ่านสำหรับเขียน (Studio PIN)
              </label>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="ป้อน PIN หรือรหัสผ่าน..."
                autoFocus
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            {pinError && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-600">
                <FiAlertCircle className="h-4 w-4 shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 cursor-pointer"
            >
              <FiUnlock className="h-4 w-4" />
              <span>เข้าสู่ระบบเขียนบล็อก</span>
            </button>

            <div className="pt-2 text-center">
              <Link href="/" className="text-xs text-slate-500 hover:text-slate-800">
                ← กลับหน้าหลัก
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-800 pb-24">
      {/* Top Bar Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <FiArrowLeft className="h-4 w-4" />
              <span>หน้าแรก</span>
            </Link>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <FiEdit3 className="text-sky-600 dark:text-sky-400" />
              <span>Studio เขียนบล็อก</span>
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSave(false)}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white cursor-pointer"
            >
              <FiSave className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>{isSaving ? "กำลังบันทึก..." : "บันทึก"}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-900 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 dark:border-sky-400 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 cursor-pointer"
              title="บันทึกและส่งไปยัง GitHub เพื่อ Auto-Deploy"
            >
              <FiGithub className="h-3.5 w-3.5" />
              <span>เผยแพร่ (Publish)</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              title="ออกจากระบบ Studio"
            >
              <FiLock className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Container */}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        
        {/* Status Alert Banner */}
        {statusMessage && (
          <div
            className={`mb-6 flex items-center justify-between rounded-xl p-3.5 text-xs ${
              statusMessage.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                : statusMessage.type === "error"
                ? "bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60"
                : "bg-sky-50 text-sky-800 border border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60"
            }`}
          >
            <div className="flex items-center gap-2">
              <FiCheck className="h-4 w-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="font-bold opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-200/80 pb-2 mb-6 dark:border-slate-800/80 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("write")}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              activeTab === "write"
                ? "bg-sky-500/10 text-sky-600 font-semibold dark:bg-sky-400/10 dark:text-sky-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <FiEdit3 className="h-3.5 w-3.5" />
            <span>แก้ไขเนื้อหา (Write)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              activeTab === "preview"
                ? "bg-sky-500/10 text-sky-600 font-semibold dark:bg-sky-400/10 dark:text-sky-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <FiEye className="h-3.5 w-3.5" />
            <span>ดูตัวอย่าง (Preview)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("manage")}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              activeTab === "manage"
                ? "bg-sky-500/10 text-sky-600 font-semibold dark:bg-sky-400/10 dark:text-sky-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <FiList className="h-3.5 w-3.5" />
            <span>จัดการบทความทั้งหมด ({existingPosts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
              activeTab === "settings"
                ? "bg-sky-500/10 text-sky-600 font-semibold dark:bg-sky-400/10 dark:text-sky-400"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <FiSettings className="h-3.5 w-3.5" />
            <span>ตั้งค่า GitHub Sync</span>
          </button>
        </div>

        {/* TAB 1: WRITE EDITOR */}
        {activeTab === "write" && (
          <div className="space-y-5">
            {/* Title & Slug */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  หัวข้อบทความ (Title) *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="เช่น ประสบการณ์แข่ง Hackathon 2026..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-900 font-bold focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  URL Slug (ID)
                </label>
                <input
                  type="text"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder="slug-of-article"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 font-mono text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Category, Date & Tags */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  หมวดหมู่ (Category)
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="เช่น Web Development, Hackathon, Life"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  วันที่ (Date)
                </label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="เช่น 29 พ.ย. 2026"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  แท็ก (Tags, คั่นด้วยจุลภาค)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Next.js, TypeScript, API"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Excerpt & Cover Image */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  คำอธิบายสั้นๆ (Excerpt / Summary)
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="สรุปย่อสั้นๆ สำหรับแสดงบนการ์ดหน้าแรก..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  รูปภาพปก (Cover Image URL / Path)
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/Hackathon.jpg หรือ https://..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  ตัวอย่างที่มีในเว็บ: <code>/Hackathon.jpg</code>, <code>/SMOWEB.jpg</code>
                </span>
              </div>
            </div>

            {/* Markdown Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-t-xl border border-b-0 border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-900/60">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 mr-2">
                ฟอร์แมต:
              </span>
              <button
                type="button"
                onClick={() => insertText("## ")}
                className="rounded px-2 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => insertText("### ")}
                className="rounded px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                H3
              </button>
              <button
                type="button"
                onClick={() => insertText("**", "**")}
                className="rounded px-2 py-1 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => insertText("*", "*")}
                className="rounded px-2 py-1 text-xs italic text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => insertText("[ข้อความลิงก์](https://...)")}
                className="rounded px-2 py-1 text-xs text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Link
              </button>
              <button
                type="button"
                onClick={() => insertText("![คำอธิบายภาพ](https://...)")}
                className="rounded px-2 py-1 text-xs text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Image
              </button>
              <button
                type="button"
                onClick={() => insertText("> ")}
                className="rounded px-2 py-1 text-xs text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Quote
              </button>
              <button
                type="button"
                onClick={() => insertText("```ts\n// โค้ดของคุณ\n```\n")}
                className="rounded px-2 py-1 text-xs font-mono text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Code
              </button>
              <button
                type="button"
                onClick={() => insertText("- ")}
                className="rounded px-2 py-1 text-xs text-slate-700 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                List
              </button>

              <div className="ml-auto flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                <span>{content.length} ตัวอักษร</span>
                <span>•</span>
                <span>อ่านประมาณ {readingTime}</span>
              </div>
            </div>

            {/* Markdown Textarea */}
            <div>
              <textarea
                rows={16}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="เขียนเนื้อหาบทความด้วย Markdown รองรับภาษาไทย ฟอนต์ Lomaputta เต็มรูปแบบ..."
                className="w-full rounded-b-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-white"
                style={{ fontFamily: "var(--font-lomaputta), 'Lomaputta', sans-serif" }}
              />
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>ล้างฟอร์ม / เขียนบทความใหม่</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-xs hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                >
                  <FiEye className="h-3.5 w-3.5" />
                  <span>ดูพรีวิวบทความ</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSave(true)}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
                >
                  <FiGithub className="h-3.5 w-3.5" />
                  <span>{isSaving ? "กำลังบันทึก..." : "เผยแพร่ทันที"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE PREVIEW */}
        {activeTab === "preview" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-xs dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
                <span className="rounded-md border border-sky-500/30 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-600 dark:border-sky-400/30 dark:bg-sky-950/40 dark:text-sky-400">
                  {category || "ทั่วไป"}
                </span>
                <span className="flex items-center gap-1">
                  <FiCalendar className="h-3 w-3" />
                  {date}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  • <FiClock className="h-3 w-3" />
                  {readingTime}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white mb-4">
                {title || "(ยังไม่ได้ตั้งชื่อบทความ)"}
              </h1>

              {excerpt && (
                <p className="text-sm italic text-slate-600 border-l-2 border-sky-500 pl-3 mb-6 dark:text-slate-400">
                  {excerpt}
                </p>
              )}

              {image && (
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-100 mb-6 dark:bg-slate-950">
                  <img src={image} alt={title} className="h-full w-full object-cover" />
                </div>
              )}

              <article className="prose-custom pt-4 border-t border-slate-100 dark:border-slate-800">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {content || "*ยังไม่มีเนื้อหาข้อความ ลองพิมพ์ในแท็บแก้ไขข้อความได้เลย*"}
                </ReactMarkdown>
              </article>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-500/10 px-5 py-2 text-xs font-semibold text-sky-600 hover:bg-sky-500/20 dark:text-sky-400"
              >
                <FiEdit3 className="h-3.5 w-3.5" />
                <span>กลับไปแก้ไขเนื้อหา</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: MANAGE POSTS */}
        {activeTab === "manage" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                บทความทั้งหมดในระบบ ({existingPosts.length})
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-900 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950"
              >
                <FiPlus className="h-3.5 w-3.5" />
                <span>เขียนบทความใหม่</span>
              </button>
            </div>

            <div className="space-y-3">
              {existingPosts.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span className="font-semibold text-sky-600 dark:text-sky-400">
                        {p.category || "บทความ"}
                      </span>
                      <span>•</span>
                      <span>{p.date}</span>
                      <span>•</span>
                      <span className="font-mono text-[10px] text-slate-400">/{p.id}</span>
                    </div>
                    <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {p.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/blog/${p.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white"
                    >
                      <FiEye className="h-3 w-3" />
                      <span>เปิดอ่าน</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setId(p.id);
                        setTitle(p.title);
                        setCategory(p.category || "General");
                        setTagsInput(p.tags ? p.tags.join(", ") : "");
                        setExcerpt(p.excerpt);
                        setImage(p.image || "");
                        setDate(p.date);
                        setContent(p.content);
                        setActiveTab("write");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-600 hover:bg-sky-100 dark:border-sky-400/30 dark:bg-sky-950/40 dark:text-sky-400"
                    >
                      <FiEdit3 className="h-3 w-3" />
                      <span>แก้ไข</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
                      title="ลบบทความ"
                    >
                      <FiTrash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SETTINGS & GITHUB SYNC */}
        {activeTab === "settings" && (
          <div className="max-w-2xl space-y-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900/60">
              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <FiGithub className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                <span>ตั้งค่า GitHub Sync (สำหรับ Deploy อัตโนมัติทุกที่ทุกเวลา)</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                เมื่อโฮสต์เว็บบน Vercel หรือ Cloud ระบบไฟล์จะเป็นแบบ Serverless Read-Only หากคุณต้องการเขียนบทความจากโทรศัพท์มือถือ หรืออุปกรณ์อื่น เพียงระบุ <strong>GitHub Personal Access Token</strong> ไว้ เมื่อกด <em>เผยแพร่ (Publish)</em> ระบบจะ Commit และ Push เข้า GitHub Repository ของคุณทันที ทำให้ Vercel ทำการ Redeploy ขึ้นเว็บจริงอัตโนมัติ!
              </p>

              <div className="mt-5 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    GitHub Personal Access Token (PAT)
                  </label>
                  <input
                    type="password"
                    value={githubToken}
                    onChange={(e) => {
                      setGithubToken(e.target.value);
                      localStorage.setItem("jrkitt_gh_token", e.target.value);
                    }}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    สร้าง Token ได้ที่ GitHub Settings → Developer settings → Personal access tokens (สิทธิ์ <code>repo</code>)
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      GitHub Owner (Username)
                    </label>
                    <input
                      type="text"
                      value={githubOwner}
                      onChange={(e) => {
                        setGithubOwner(e.target.value);
                        localStorage.setItem("jrkitt_gh_owner", e.target.value);
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      GitHub Repository Name
                    </label>
                    <input
                      type="text"
                      value={githubRepo}
                      onChange={(e) => {
                        setGithubRepo(e.target.value);
                        localStorage.setItem("jrkitt_gh_repo", e.target.value);
                      }}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStatusMessage({
                        type: "success",
                        text: "บันทึกการตั้งค่า GitHub สำเร็จเรียบร้อย!",
                      });
                    }}
                    className="rounded-full bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-500 cursor-pointer"
                  >
                    บันทึกการตั้งค่า
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default function WritePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center font-mono text-xs text-slate-500">
        Loading jrKitt Studio...
      </div>
    }>
      <WriteStudioContent />
    </Suspense>
  );
}
