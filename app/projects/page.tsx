import fs from "fs";
import path from "path";
import Link from "next/link";
import { FiArrowLeft, FiExternalLink, FiGithub } from "react-icons/fi";
import { Project } from "../../lib/projects";

function getProjects(): Project[] {
  try {
    const filePath = path.join(process.cwd(), "public", "project.json");
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load project.json:", err);
  }
  return [];
}

export default function ProjectsPage() {
  const projects = getProjects();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors dark:bg-[#090b10] dark:text-slate-100">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้าแรก</span>
          </Link>
        </div>

        {/* Projects Bullet Point List */}
        <ul className="space-y-5 my-4">
          {projects.map((project) => (
            <li key={project.id} className="group">
              <div className="flex items-baseline gap-2.5">
                <span className="text-sky-500 dark:text-sky-400 select-none text-base">•</span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    {project.link ? (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-base text-slate-900 hover:text-sky-600 dark:text-white dark:hover:text-sky-400 hover:underline underline-offset-4 transition inline-flex items-center gap-1.5"
                      >
                        <span>{project.title}</span>
                        <FiExternalLink className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    ) : project.github ? (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold text-base text-slate-900 hover:text-sky-600 dark:text-white dark:hover:text-sky-400 hover:underline underline-offset-4 transition inline-flex items-center gap-1.5"
                      >
                        <span>{project.title}</span>
                        <FiGithub className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    ) : (
                      <span className="font-bold text-base text-slate-900 dark:text-white">
                        {project.title}
                      </span>
                    )}

                    {project.category && (
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        ({project.category})
                      </span>
                    )}
                  </div>

                  {project.description && (
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {project.description}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    {project.tags && project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                        {project.tags.map((tag) => (
                          <span key={tag}>#{tag}</span>
                        ))}
                      </div>
                    )}

                    {project.github && project.link && project.github !== project.link && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[11px] text-sky-600 hover:underline dark:text-sky-400 inline-flex items-center gap-1"
                      >
                        <FiGithub className="h-3 w-3" />
                        <span>Source</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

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
