"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { getString, slugify } from "@/lib/form";
import { prisma } from "@/lib/prisma";

export type TopicKind = "category" | "tag" | "series";
export type TopicFormState = { error: string | null; saved: number };

/** Add or rename a category, tag or series. Returns an error to show in the form. */
export async function saveTopicAction(
  previous: TopicFormState,
  formData: FormData,
): Promise<TopicFormState> {
  await requireAdmin();
  const kind = getString(formData, "kind") as TopicKind;
  const id = getString(formData, "id");
  const name = getString(formData, "name");
  const slug = slugify(getString(formData, "slug") || name);
  const description = getString(formData, "description") || null;
  const notThis = id ? { NOT: { id } } : {};

  if (!name || !slug)
    return {
      ...previous,
      error: "Give it a name with at least one letter or number.",
    };

  let clash: string | undefined;

  if (kind === "category") {
    clash = (
      await prisma.category.findFirst({
        where: { OR: [{ slug }, { name }], ...notThis },
      })
    )?.name;
    if (!clash) {
      const data = { name, slug, description };
      await (id
        ? prisma.category.update({ where: { id }, data })
        : prisma.category.create({ data }));
    }
  } else if (kind === "tag") {
    clash = (
      await prisma.tag.findFirst({
        where: { OR: [{ slug }, { name }], ...notThis },
      })
    )?.name;
    if (!clash) {
      const data = { name, slug };
      await (id
        ? prisma.tag.update({ where: { id }, data })
        : prisma.tag.create({ data }));
    }
  } else if (kind === "series") {
    clash = (await prisma.series.findFirst({ where: { slug, ...notThis } }))
      ?.title;
    if (!clash) {
      const data = { title: name, slug, description };
      await (id
        ? prisma.series.update({ where: { id }, data })
        : prisma.series.create({ data }));
    }
  } else {
    throw new Error("Unknown topic kind.");
  }

  if (clash) {
    return {
      ...previous,
      error: `"${clash}" already uses that name or URL name.`,
    };
  }

  revalidatePath("/", "layout");
  return { error: null, saved: previous.saved + 1 };
}

/**
 * Delete a topic. Posts keep existing: a deleted tag or series just drops off
 * them. A category that still has posts cannot be deleted (the page hides the
 * button, and the database refuses it too).
 */
export async function deleteTopicAction(formData: FormData) {
  await requireAdmin();
  const kind = getString(formData, "kind") as TopicKind;
  const id = getString(formData, "id");

  if (kind === "category") await prisma.category.delete({ where: { id } });
  else if (kind === "tag") await prisma.tag.delete({ where: { id } });
  else if (kind === "series") await prisma.series.delete({ where: { id } });

  revalidatePath("/", "layout");
}
