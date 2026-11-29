"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  FiArrowLeft, 
  FiCalendar, 
  FiClock, 
  FiEdit3, 
  FiShare2, 
  FiCheck 
} from "react-icons/fi";
import { BlogPost } from "@/lib/blog";

export default function BlogPostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/posts")
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data: BlogPost[]) => {
        let found = data.find((p) => p.id === params.id);
        if (!found) {
          try {
            const localDrafts = localStorage.getItem("jrkitt_published_posts");
            if (localDrafts) {
              const parsed: BlogPost[] = JSON.parse(localDrafts);
              found = parsed.find((p) => p.id === params.id);
            }
          } catch (_) {}
        }
        setPost(found || null);
      })
      .catch(() => {
        fetch("/blog.json")
          .then((res) => res.json())
          .then((data: BlogPost[]) => {
            const found = data.find((p) => p.id === params.id);
            setPost(found || null);
          })
          .catch((err) => console.error("Failed to load blog post", err));
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-slate-500 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-sky-500" />
          <span>กำลังโหลดเนื้อหาบทความ...</span>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900">ไม่พบบทความนี้</h1>
        <p className="mt-2 text-slate-500 text-xs">บทความที่คุณกำลังค้นหาอาจถูกลบหรือย้ายที่อยู่</p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-slate-900 bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
        >
          <FiArrowLeft className="h-4 w-4" />
          <span>กลับหน้าแรก</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20 text-slate-800">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        
        {/* Navigation Bar */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:text-slate-900"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าแรก</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 shadow-xs transition hover:border-slate-300 hover:text-slate-900"
              title="คัดลอกลิงก์บทความ"
            >
              {copied ? (
                <>
                  <FiCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600">คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <FiShare2 className="h-3.5 w-3.5" />
                  <span>แชร์</span>
                </>
              )}
            </button>

            <Link
              href={`/write?id=${post.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-600 transition hover:bg-sky-100"
              title="แก้ไขบทความนี้"
            >
              <FiEdit3 className="h-3.5 w-3.5" />
              <span>แก้ไข</span>
            </Link>
          </div>
        </div>

        {/* Article Header */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
            {post.category && (
              <span className="rounded-md border border-sky-500/30 bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-600">
                {post.category}
              </span>
            )}
            <span className="flex items-center gap-1 font-mono">
              <FiCalendar className="h-3.5 w-3.5" />
              {post.date}
            </span>
            {post.readingTime && (
              <span className="flex items-center gap-1 text-slate-400">
                • <FiClock className="h-3.5 w-3.5" />
                {post.readingTime}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600 italic border-l-2 border-sky-500/40 pl-4 py-1">
              {post.excerpt}
            </p>
          )}

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-mono text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Cover Image */}
        {post.image && (
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs mb-10">
            <img
              src={post.image}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Article Markdown Body */}
        <article className="prose-custom rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-xs">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {post.content}
          </ReactMarkdown>
        </article>

        {/* Author Card Footer */}
        <div className="mt-10 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-4">
          <a
            href="https://github.com/jrKitt"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub: @jrKitt"
            className="group shrink-0"
          >
            <img
              src="https://github.com/jrKitt.png"
              alt="Kittichai Raksawong"
              className="h-14 w-14 rounded-full border border-slate-200 object-cover transition group-hover:border-sky-500 group-hover:scale-105"
            />
          </a>
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-bold text-slate-900">Kittichai Raksawong</span>
              <a
                href="https://github.com/jrKitt"
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub: @jrKitt"
                className="font-mono text-xs text-sky-600 hover:text-sky-700 hover:underline transition"
              >
                @jrKitt
              </a>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              เขียนและบันทึกโดย jrKitt | Full Stack Developer
            </p>
            <div className="mt-3 flex items-center justify-center sm:justify-start gap-3 text-xs">
              <Link href="/" className="text-sky-600 hover:underline">
                อ่านบทความอื่นๆ
              </Link>
              <span className="text-slate-300">•</span>
              <a href="mailto:kittichdev@gmail.com" className="text-slate-600 hover:text-slate-900">
                ส่งความคิดเห็น / ข้อความ
              </a>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
