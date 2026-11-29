import fs from "fs";
import path from "path";
import BlogList from "../components/BlogList";
import { BlogPost } from "@/lib/blog";

export const dynamic = "force-dynamic";

function getPosts(): BlogPost[] {
  try {
    const filePath = path.join(process.cwd(), "public", "blog.json");
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Failed to load blog.json:", e);
  }
  return [];
}

export default async function Home() {
  const posts = getPosts();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors dark:bg-[#090b10] dark:text-slate-100">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        
        {/* Profile Header (Minimal & Clean) */}
        <div className="flex items-center gap-4 sm:gap-5 mb-8 pb-6 border-b border-slate-200/80 dark:border-slate-800/80">
          <img
            src="https://github.com/jrKitt.png"
            alt="Kittichai Raksawong (jrKitt)"
            className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border-2 border-slate-200 bg-slate-100 object-cover dark:border-slate-800 dark:bg-slate-900 shrink-0"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Kittichai Raksawong
            </h1>
            <p className="font-mono text-sm font-semibold text-sky-600 dark:text-sky-400">
              @jrKitt
            </p>
          </div>
        </div>

        {/* All Blog Posts as Bullet Points */}
        <BlogList initialPosts={posts} />

      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200/60 py-8 px-4 dark:border-slate-800/60 text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          © 2026 Kittichai Raksawong (jrKitt)
        </p>
      </footer>
    </div>
  );
}
