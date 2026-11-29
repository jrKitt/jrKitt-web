import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { BlogPost } from "@/lib/blog";

const filePath = path.join(process.cwd(), "public", "blog.json");

function readPosts(): BlogPost[] {
  try {
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as BlogPost[];
  } catch (err) {
    console.error("Error reading blog.json:", err);
    return [];
  }
}

function writePosts(posts: BlogPost[]): boolean {
  try {
    fs.writeFileSync(filePath, JSON.stringify(posts, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Error writing blog.json:", err);
    return false;
  }
}

export async function GET() {
  const posts = readPosts();
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  try {
    const postData = (await req.json()) as BlogPost;

    if (!postData.title || !postData.content) {
      return NextResponse.json(
        { error: "Title and content are required." },
        { status: 400 }
      );
    }

    const posts = readPosts();

    // Auto-generate id/slug if not provided
    if (!postData.id) {
      postData.id =
        postData.title
          .toLowerCase()
          .replace(/[^\w\u0E00-\u0E7F]+/g, "-")
          .replace(/^-+|-+$/g, "") || `post-${Date.now()}`;
    }

    // Default date if missing
    if (!postData.date) {
      const now = new Date();
      postData.date = now.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }

    // Auto calculate reading time
    if (!postData.readingTime) {
      const clean = postData.content.replace(/[*#`_\-\n]/g, " ").trim();
      const wordCount = clean.length > 0 ? clean.split(/\s+/).length : 0;
      const thaiChars = (clean.match(/[\u0E00-\u0E7F]/g) || []).length;
      const mins = Math.max(1, Math.ceil(wordCount / 200 + thaiChars / 500));
      postData.readingTime = `${mins} นาที`;
    }

    // Check if updating existing or adding new
    const existingIndex = posts.findIndex((p) => p.id === postData.id);
    if (existingIndex >= 0) {
      posts[existingIndex] = { ...posts[existingIndex], ...postData };
    } else {
      posts.unshift(postData);
    }

    const success = writePosts(posts);
    if (!success) {
      return NextResponse.json(
        { error: "Failed to write to file system. Use GitHub sync if in serverless environment." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, post: postData, posts });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to save post" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing post id" }, { status: 400 });
    }

    const posts = readPosts();
    const updated = posts.filter((p) => p.id !== id);

    if (updated.length === posts.length) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    writePosts(updated);
    return NextResponse.json({ success: true, posts: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Failed to delete post" },
      { status: 500 }
    );
  }
}
