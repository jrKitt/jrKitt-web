"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BlogPost } from "@/lib/blog";

interface BlogListProps {
  initialPosts?: BlogPost[];
}

export default function BlogList({ initialPosts = [] }: BlogListProps) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);

  useEffect(() => {
    fetch("/api/posts")
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data: BlogPost[]) => {
        try {
          const localDrafts = localStorage.getItem("jrkitt_published_posts");
          if (localDrafts) {
            const parsed: BlogPost[] = JSON.parse(localDrafts);
            const map = new Map<string, BlogPost>();
            data.forEach((p) => map.set(p.id, p));
            parsed.forEach((p) => map.set(p.id, p));
            setPosts(Array.from(map.values()));
            return;
          }
        } catch (_) {}
        setPosts(data);
      })
      .catch(() => {
        fetch("/blog.json")
          .then((res) => res.json())
          .then((data) => setPosts(data))
          .catch((err) => console.error("Failed to load blog posts", err));
      });
  }, []);

  if (posts.length === 0) {
    return (
      <div className="py-4 text-xs text-slate-400 font-mono">
        ยังไม่มีบทความ
      </div>
    );
  }

  return (
    <ul className="space-y-3.5 my-2">
      {posts.map((post) => (
        <li
          key={post.id}
          className="group flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 text-sm sm:text-base"
        >
          <div className="flex items-baseline gap-2.5 min-w-0">
            <span className="text-sky-500 dark:text-sky-400 select-none text-base">•</span>
            <Link
              href={`/blog/${post.id}`}
              className="font-medium text-slate-800 hover:text-sky-600 dark:text-slate-200 dark:hover:text-sky-400 hover:underline underline-offset-4 transition"
            >
              {post.title}
            </Link>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono shrink-0 pl-5 sm:pl-3">
            {post.date}
          </span>
        </li>
      ))}
    </ul>
  );
}
