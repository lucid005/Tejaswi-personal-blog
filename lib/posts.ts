import { notFound } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { publishedPostWhere } from "@/lib/post-visibility";
import { prisma } from "@/lib/prisma";

export { publishedPostWhere };

const postInclude = {
  author: {
    select: {
      name: true,
      username: true,
      bio: true,
      avatarUrl: true,
    },
  },
  category: true,
  series: true,
  tags: {
    include: {
      tag: true,
    },
  },
} satisfies Prisma.PostInclude;

export type PublicPost = Prisma.PostGetPayload<{
  include: typeof postInclude;
}>;

export type PublishedPostSort = "newest" | "oldest" | "title" | "reading";

export type PublishedPostFilters = {
  category?: string;
  tag?: string;
  sort?: PublishedPostSort;
  take?: number;
  skip?: number;
};

function getPostOrderBy(sort: PublishedPostSort = "newest") {
  if (sort === "oldest") {
    return [{ publishedAt: "asc" }] satisfies Prisma.PostOrderByWithRelationInput[];
  }

  if (sort === "title") {
    return [{ title: "asc" }] satisfies Prisma.PostOrderByWithRelationInput[];
  }

  if (sort === "reading") {
    return [
      { readingTimeMinutes: "asc" },
      { publishedAt: "desc" },
    ] satisfies Prisma.PostOrderByWithRelationInput[];
  }

  return [
    { pinned: "desc" },
    { publishedAt: "desc" },
  ] satisfies Prisma.PostOrderByWithRelationInput[];
}

function publishedPostFilterWhere(options?: PublishedPostFilters) {
  return {
    ...publishedPostWhere(),
    ...(options?.category
      ? {
          category: {
            slug: options.category,
          },
        }
      : {}),
    ...(options?.tag
      ? {
          tags: {
            some: {
              tag: {
                slug: options.tag,
              },
            },
          },
        }
      : {}),
  } satisfies Prisma.PostWhereInput;
}

export async function getPublishedPosts(filters?: number | PublishedPostFilters) {
  const options = typeof filters === "number" ? { take: filters } : filters;

  return prisma.post.findMany({
    where: publishedPostFilterWhere(options),
    include: postInclude,
    orderBy: getPostOrderBy(options?.sort),
    take: options?.take,
    skip: options?.skip,
  });
}

export async function countPublishedPosts(filters?: PublishedPostFilters) {
  return prisma.post.count({ where: publishedPostFilterWhere(filters) });
}

export async function getFeaturedPost() {
  return prisma.post.findFirst({
    where: {
      ...publishedPostWhere(),
      OR: [{ featured: true }, { pinned: true }],
    },
    include: postInclude,
    orderBy: [{ pinned: "desc" }, { featured: "desc" }, { publishedAt: "desc" }],
  });
}

export async function getPostBySlug(slug: string) {
  return prisma.post.findFirst({
    where: {
      ...publishedPostWhere(),
      slug,
    },
    include: postInclude,
  });
}

export async function getPostBySlugOrNotFound(slug: string) {
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return post;
}

/**
 * The posts either side of this one by publish date. Inside a series they are
 * the previous and next parts of that series; otherwise the older and newer
 * posts on the whole blog.
 */
export async function getPostNeighbours(post: PublicPost) {
  const now = new Date();
  const at = post.publishedAt ?? now;
  const scope = {
    status: publishedPostWhere().status,
    ...(post.seriesId ? { seriesId: post.seriesId } : {}),
  };
  const select = { slug: true, title: true } as const;

  // ponytail: posts sharing the exact same publish time skip each other; fine for one author.
  const [previous, next] = await Promise.all([
    prisma.post.findFirst({
      where: { ...scope, publishedAt: { lt: at } },
      orderBy: { publishedAt: "desc" },
      select,
    }),
    prisma.post.findFirst({
      where: { ...scope, publishedAt: { gt: at, lte: now } },
      orderBy: { publishedAt: "asc" },
      select,
    }),
  ]);

  return { previous, next };
}

export async function getRelatedPosts(post: PublicPost, take = 3) {
  const tagIds = post.tags.map(({ tag }) => tag.id);

  return prisma.post.findMany({
    where: {
      ...publishedPostWhere(),
      id: {
        not: post.id,
      },
      OR: [
        { categoryId: post.categoryId },
        { seriesId: post.seriesId },
        {
          tags: {
            some: {
              tagId: {
                in: tagIds,
              },
            },
          },
        },
      ],
    },
    include: postInclude,
    orderBy: [{ publishedAt: "desc" }],
    take,
  });
}

export async function getCategoriesWithPosts() {
  return prisma.category.findMany({
    include: {
      posts: {
        where: publishedPostWhere(),
        include: postInclude,
        orderBy: [{ publishedAt: "desc" }],
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function getTagsWithPosts() {
  return prisma.tag.findMany({
    include: {
      posts: {
        where: {
          post: publishedPostWhere(),
        },
        include: {
          post: {
            include: postInclude,
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function getPostsByCategorySlug(slug: string) {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      posts: {
        where: publishedPostWhere(),
        include: postInclude,
        orderBy: [{ publishedAt: "desc" }],
      },
    },
  });

  if (!category) {
    notFound();
  }

  return category;
}

export async function getPostsByTagSlug(slug: string) {
  const tag = await prisma.tag.findUnique({
    where: { slug },
    include: {
      posts: {
        where: {
          post: publishedPostWhere(),
        },
        include: {
          post: {
            include: postInclude,
          },
        },
      },
    },
  });

  if (!tag) {
    notFound();
  }

  return {
    ...tag,
    posts: tag.posts.map(({ post }) => post),
  };
}

export async function getSeriesList() {
  return prisma.series.findMany({
    include: {
      posts: {
        where: publishedPostWhere(),
        include: postInclude,
        orderBy: [{ publishedAt: "desc" }],
      },
    },
    orderBy: { title: "asc" },
  });
}

export async function getSeriesBySlug(slug: string) {
  const series = await prisma.series.findUnique({
    where: { slug },
    include: {
      posts: {
        where: publishedPostWhere(),
        include: postInclude,
        orderBy: [{ publishedAt: "asc" }],
      },
    },
  });

  if (!series) {
    notFound();
  }

  return series;
}

export async function searchPosts(query: string, take?: number) {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return [];
  }

  return prisma.post.findMany({
    where: {
      ...publishedPostWhere(),
      OR: [
        {
          title: {
            contains: trimmedQuery,
            mode: "insensitive",
          },
        },
        {
          shortDescription: {
            contains: trimmedQuery,
            mode: "insensitive",
          },
        },
        {
          category: {
            name: {
              contains: trimmedQuery,
              mode: "insensitive",
            },
          },
        },
        {
          tags: {
            some: {
              tag: {
                name: {
                  contains: trimmedQuery,
                  mode: "insensitive",
                },
              },
            },
          },
        },
      ],
    },
    include: postInclude,
    orderBy: [{ publishedAt: "desc" }],
    take,
  });
}

export async function getArchiveFilters() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
    }),
    prisma.tag.findMany({
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  return {
    categories,
    tags,
  };
}

export function formatPostDate(date: Date | null) {
  if (!date) {
    return "Draft";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function getPostHref(post: Pick<PublicPost, "slug">) {
  return `/blog/${post.slug}`;
}
