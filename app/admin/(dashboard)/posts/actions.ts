"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PostStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/admin-auth";
import { getString, slugify } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { uploadCoverImage } from "@/lib/storage";

export type PostFormState = { error: string | null };

// Select value that means "create a new one from the text box beside it".
const NEW = "__new";

function fail(error: string): PostFormState {
  return { error };
}

async function categoryIdFor(formData: FormData) {
  const picked = getString(formData, "categoryId");
  if (picked !== NEW) return picked;

  const name = getString(formData, "newCategory");
  const slug = slugify(name);
  const found = await prisma.category.findFirst({
    where: { OR: [{ slug }, { name }] },
  });
  return (found ?? (await prisma.category.create({ data: { name, slug } }))).id;
}

async function seriesIdFor(formData: FormData) {
  const picked = getString(formData, "seriesId");
  if (picked !== NEW) return picked || null;

  const title = getString(formData, "newSeries");
  const slug = slugify(title);
  const found = await prisma.series.findUnique({ where: { slug } });
  return (found ?? (await prisma.series.create({ data: { title, slug } }))).id;
}

async function tagIdsFor(formData: FormData) {
  const picked = formData
    .getAll("tagIds")
    .filter((value): value is string => typeof value === "string" && !!value);
  const typed = getString(formData, "newTags")
    .split(",")
    .map((name) => name.trim())
    .filter((name) => slugify(name));

  const created = await Promise.all(
    typed.map(async (name) => {
      const slug = slugify(name);
      const found = await prisma.tag.findFirst({
        where: { OR: [{ slug }, { name }] },
      });
      return found ?? prisma.tag.create({ data: { name, slug } });
    }),
  );

  return [...new Set([...picked, ...created.map((tag) => tag.id)])];
}

/**
 * Create or update a post. Returns an error message instead of throwing, so
 * the form can show it and keep everything that was typed.
 */
export async function savePostAction(
  _previousState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  const admin = await requireAdmin();
  const id = getString(formData, "id");
  const intent = getString(formData, "intent");
  const title = getString(formData, "title");
  const slug = slugify(getString(formData, "slug") || title);
  const shortDescription = getString(formData, "shortDescription");
  const content = getString(formData, "content");
  const category = getString(formData, "categoryId");

  if (!title) return fail("Give the post a title.");
  if (!slug) return fail("The URL name needs at least one letter or number.");
  if (!shortDescription)
    return fail(
      "Write a short description. It shows on post cards and in search results.",
    );
  if (!content) return fail("The post has no text yet.");
  if (
    !category ||
    (category === NEW && !slugify(getString(formData, "newCategory")))
  )
    return fail("Choose a category, or name the new one.");
  if (
    getString(formData, "seriesId") === NEW &&
    !slugify(getString(formData, "newSeries"))
  )
    return fail("Name the new series, or choose an existing one.");

  const [existing, slugTaken] = await Promise.all([
    id
      ? prisma.post.findUnique({ where: { id }, select: { publishedAt: true } })
      : null,
    prisma.post.findFirst({
      where: { slug, ...(id ? { NOT: { id } } : {}) },
      select: { title: true },
    }),
  ]);

  if (id && !existing) return fail("This post no longer exists.");
  if (slugTaken)
    return fail(
      `"${slugTaken.title}" already uses the URL name "${slug}". Pick a different one.`,
    );

  // A date that already passed is the post's real publish date: keep it, so
  // unpublishing and republishing an old essay does not move it to today.
  const now = new Date();
  const pastDate =
    existing?.publishedAt && existing.publishedAt <= now
      ? existing.publishedAt
      : null;
  let status: PostStatus = PostStatus.DRAFT;
  let publishedAt = pastDate;

  if (intent === "publish") {
    status = PostStatus.PUBLISHED;
    publishedAt = pastDate ?? now;
  } else if (intent === "schedule") {
    // The browser sends this as an ISO string, so the author's time zone is kept.
    const at = new Date(getString(formData, "scheduledFor"));
    if (Number.isNaN(at.getTime()) || at <= now)
      return fail("Pick a date and time in the future to schedule the post.");
    status = PostStatus.PUBLISHED;
    publishedAt = at;
  }

  let coverImageUrl: string | null;
  try {
    const file = formData.get("coverImageFile");
    coverImageUrl =
      (await uploadCoverImage(file instanceof File ? file : null, slug)) ||
      getString(formData, "coverImageUrl") ||
      null;
  } catch (error) {
    return fail(
      error instanceof Error
        ? error.message
        : "The cover image could not be uploaded.",
    );
  }

  const [categoryId, seriesId, tagIds] = await Promise.all([
    categoryIdFor(formData),
    seriesIdFor(formData),
    tagIdsFor(formData),
  ]);

  const data = {
    title,
    slug,
    shortDescription,
    content,
    coverImageUrl,
    status,
    publishedAt,
    featured: formData.get("featured") === "on",
    pinned: formData.get("pinned") === "on",
    readingTimeMinutes: Math.max(
      1,
      Number.parseInt(getString(formData, "readingTimeMinutes"), 10) || 1,
    ),
    authorNote: getString(formData, "authorNote") || null,
    behindThePost: getString(formData, "behindThePost") || null,
    metaTitle: getString(formData, "metaTitle") || null,
    metaDescription: getString(formData, "metaDescription") || null,
    ogImageUrl: getString(formData, "ogImageUrl") || null,
    category: { connect: { id: categoryId } },
    tags: {
      create: tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
    },
  };

  if (id) {
    await prisma.post.update({
      where: { id },
      data: {
        ...data,
        series: seriesId ? { connect: { id: seriesId } } : { disconnect: true },
        tags: { deleteMany: {}, ...data.tags },
      },
    });
  } else {
    await prisma.post.create({
      data: {
        ...data,
        author: { connect: { id: admin.id } },
        ...(seriesId ? { series: { connect: { id: seriesId } } } : {}),
      },
    });
  }

  revalidatePath("/", "layout");
  redirect("/admin/posts");
}

/** Archive a post (hidden from readers, kept in the library) or restore it to drafts. */
export async function setPostStatusAction(formData: FormData) {
  await requireAdmin();
  const id = getString(formData, "id");
  const status = getString(formData, "status");

  if (status !== PostStatus.ARCHIVED && status !== PostStatus.DRAFT) {
    throw new Error("Unknown post status.");
  }

  await prisma.post.update({ where: { id }, data: { status } });
  revalidatePath("/", "layout");
}

export async function deletePostAction(formData: FormData) {
  await requireAdmin();
  const id = getString(formData, "id");

  if (!id) {
    throw new Error("Post id is required.");
  }

  await prisma.post.delete({ where: { id } });
  revalidatePath("/", "layout");
}
