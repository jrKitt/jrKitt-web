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
    <div className="min-h-screen bg-white text-slate-800">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        
        {/* Profile Header (Minimal & Clean) */}
        <div className="flex items-center gap-4 sm:gap-5 mb-8 pb-6 border-b border-slate-200/80">
          <a
            href="https://github.com/jrKitt"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub: @jrKitt"
            className="group shrink-0"
          >
            <img
              src="https://github.com/jrKitt.png"
              alt="Kittichai Raksawong (jrKitt)"
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border-2 border-slate-200 bg-slate-100 object-cover transition group-hover:border-sky-500 group-hover:scale-105"
            />
          </a>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
              Kittichai Raksawong
            </h1>
            <a
              href="https://github.com/jrKitt"
              target="_blank"
              rel="noopener noreferrer"
              title="GitHub: @jrKitt"
              className="inline-block font-mono text-sm font-semibold text-sky-600 hover:text-sky-700 hover:underline underline-offset-4 transition"
            >
              @jrKitt
            </a>
          </div>
        </div>

        {/* All Blog Posts as Bullet Points */}
        <BlogList initialPosts={posts} />

      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200/60 py-8 px-4 text-center">
        <p className="text-xs text-slate-500">
          © 2026 Kittichai Raksawong (jrKitt)
        </p>
      </footer>
    </div>
  );
}
