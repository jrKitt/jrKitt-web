import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { token, owner, repo, content, message } = await req.json();

    const repoOwner = owner || process.env.GITHUB_OWNER || "jrKitt";
    const repoName = repo || process.env.GITHUB_REPO || "jrKitt-web";
    const githubToken = token || process.env.GITHUB_TOKEN;

    if (!githubToken) {
      return NextResponse.json(
        { error: "GitHub Token is required to commit to repository." },
        { status: 400 }
      );
    }

    const path = "public/blog.json";
    const url = `https://api.github.com/repos/${repoOwner}/${repoName}/contents/${path}`;

    // 1. Fetch current file to get sha
    let sha: string | undefined;
    const getRes = await fetch(url, {
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (getRes.ok) {
      const data = await getRes.json();
      sha = data.sha;
    }

    // 2. Put updated content
    const base64Content = Buffer.from(
      typeof content === "string" ? content : JSON.stringify(content, null, 2),
      "utf-8"
    ).toString("base64");

    const putRes = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github.v3+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: message || "feat(blog): update blog posts via jrKitt studio",
        content: base64Content,
        sha,
      }),
    });

    if (!putRes.ok) {
      const errData = await putRes.json();
      return NextResponse.json(
        { error: errData.message || "Failed to commit to GitHub" },
        { status: putRes.status }
      );
    }

    const result = await putRes.json();
    return NextResponse.json({ success: true, commit: result.commit });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
