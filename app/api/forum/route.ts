// app/api/forum/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const postSchema = z.object({
  title: z.string().min(5).max(200),
  content: z.string().min(20),
  category: z.string(),
  isAnonymous: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const page = parseInt(searchParams.get("page") || "1");

  const where: any = { isDeleted: false };
  if (category && category !== "all") where.category = category;

  const [posts, total] = await Promise.all([
    prisma.forumPost.findMany({
      where,
      include: {
        user: { select: { name: true, image: true } },
        _count: { select: { comments: true } },
      },
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * 10,
      take: 10,
    }),
    prisma.forumPost.count({ where }),
  ]);

  const mapped = posts.map((p) => ({
    ...p,
    authorName: p.isAnonymous ? "Anonymous Sister" : p.user.name,
    authorImage: p.isAnonymous ? null : p.user.image,
    commentCount: p._count.comments,
  }));

  return NextResponse.json({ success: true, data: mapped, total });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = postSchema.parse(await req.json());
  const post = await prisma.forumPost.create({
    data: { userId: session.user.id, ...data },
    include: { user: { select: { name: true } } },
  });

  return NextResponse.json({ success: true, data: post }, { status: 201 });
}

// Comments
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId, content, isAnonymous } = await req.json();
  const comment = await prisma.forumComment.create({
    data: {
      postId,
      userId: session.user.id,
      content,
      isAnonymous: isAnonymous || false,
    },
    include: { user: { select: { name: true, image: true } } },
  });

  return NextResponse.json({ success: true, data: comment }, { status: 201 });
}
