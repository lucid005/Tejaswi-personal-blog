import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  CommentStatus,
  PostStatus,
  PrismaClient,
  ReactionType,
  UserRole,
} from "../generated/prisma/client";

// Dummy content for seeing how the blog looks with a few months of writing.
// It only runs on an empty blog: wipe the content tables first to re-seed.

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

if (!configuredAdminEmail) {
  throw new Error("ADMIN_EMAIL is not set. Refusing to seed an admin account.");
}

const adminEmail: string = configuredAdminEmail;

const categories = [
  { name: "Essays", slug: "essays", description: "Longer pieces on attention, work, and ordinary days." },
  { name: "Reading notes", slug: "reading-notes", description: "What a book left behind, kept short." },
  { name: "Life", slug: "life", description: "Routines, small habits, and everyday observations." },
  { name: "Projects", slug: "projects", description: "Learning logs and notes from building things." },
  { name: "Travel", slug: "travel", description: "Places, walking, and what moving around teaches." },
];

const tags = [
  { name: "Attention", slug: "attention" },
  { name: "Habits", slug: "habits" },
  { name: "Books", slug: "books" },
  { name: "Writing", slug: "writing" },
  { name: "Tools", slug: "tools" },
  { name: "Slow living", slug: "slow-living" },
  { name: "Walking", slug: "walking" },
  { name: "Learning", slug: "learning" },
];

const series = [
  {
    title: "Slow mornings",
    slug: "slow-mornings",
    description: "Three pieces on the first hour of the day and why it is worth protecting.",
  },
  {
    title: "Building this blog",
    slug: "building-this-blog",
    description: "Notes from making a small, quiet place to publish and what readers taught me.",
  },
  {
    title: "A reading year",
    slug: "a-reading-year",
    description: "Old books read slowly, one at a time, with notes on what stayed.",
  },
];

const readers = [
  { name: "Mira Joshi", email: "mira.joshi@example.com" },
  { name: "Arjun Rao", email: "arjun.rao@example.com" },
  { name: "Lena Fischer", email: "lena.fischer@example.com" },
  { name: "Kofi Mensah", email: "kofi.mensah@example.com" },
];

type SeedPost = {
  title: string;
  slug: string;
  shortDescription: string;
  category: string;
  tags: string[];
  series?: string;
  publishedAt: string | null;
  status?: PostStatus;
  featured?: boolean;
  pinned?: boolean;
  authorNote?: string;
  behindThePost?: string;
  content: string;
};

const posts: SeedPost[] = [
  {
    title: "The gentle art of noticing",
    slug: "the-gentle-art-of-noticing",
    shortDescription: "A note on paying attention to ordinary moments before they disappear into routine.",
    category: "essays",
    tags: ["attention", "slow-living", "writing"],
    publishedAt: "2026-01-12",
    featured: true,
    pinned: true,
    authorNote: "This was the first thing I wrote for this blog, and it still sets the tone.",
    behindThePost: "Drafted over three mornings at the same window, which is probably obvious.",
    content: `Noticing is a small practice. It begins with giving ordinary things enough time to become visible: the desk before work starts, the quiet after a walk, the sentence that stays after a book is closed.

Most days move too fast for any of this. We get from one task to the next by not looking too closely at the space in between. That works, until you realise a whole month has passed and you cannot remember a single specific afternoon.

## Where it starts

For me it started with the light on the kitchen wall. Every morning it lands in a slightly different place, and for years I never saw it. Then one day I did, and I could not stop seeing it.

> Attention is the beginning of devotion.

That line, from Mary Oliver, is pinned above my desk. Not because I live up to it, but because it reminds me what I am trying to do.

## Three small exercises

- Pick one object in a room you use every day and describe it in a sentence.
- Walk a familiar route and count something: doors, trees, red things.
- At the end of the day, write down one detail you would otherwise forget.

None of this is profound. That is the point. Noticing is not about finding extraordinary things. It is about letting ordinary ones count.`,
  },
  {
    title: "The first hour belongs to no one",
    slug: "the-first-hour-belongs-to-no-one",
    shortDescription: "Why I stopped checking my phone before breakfast, and what filled the space.",
    category: "life",
    tags: ["habits", "slow-living", "attention"],
    series: "slow-mornings",
    publishedAt: "2026-02-03",
    authorNote: "Part one of a short series. The other two follow over the next few weeks.",
    content: `For a long time the first thing I saw every morning was other people's urgency. Emails, messages, headlines. By the time I had made tea, my day already had an agenda, and none of it was mine.

So I tried something simple. For the first hour after waking, the phone stays in another room.

## The first week was strange

I kept reaching for a pocket that had nothing in it. I made tea and did not know what to do with my hands. The silence felt less like peace and more like a waiting room.

By the second week, the hour started to fill itself. I read a few pages. I wrote three lines in a notebook. Some days I just sat by the window and watched the street wake up.

## What changed

- I start work with a clearer idea of what I want to do, not what others want from me.
- Small worries feel smaller when they are not the first thing I meet.
- I notice when I am tired, instead of covering it with scrolling.

> The morning is the one part of the day that has not been spent yet.

Nothing urgent has ever happened in that hour that could not wait until eight.`,
  },
  {
    title: "Coffee, light, and a page of something",
    slug: "coffee-light-and-a-page-of-something",
    shortDescription: "A small ritual for the morning that takes ten minutes and asks for nothing.",
    category: "life",
    tags: ["habits", "books", "slow-living"],
    series: "slow-mornings",
    publishedAt: "2026-02-24",
    content: `My mornings now have a shape. It is not a routine in the productivity sense, with steps and streaks. It is closer to a habit of place: the same chair, the same cup, the same patch of light.

## The ritual

Make something warm. Sit somewhere with a window. Read one page of anything that is not a screen.

That is all. Some days the page turns into twenty. Some days I read the same paragraph four times because my mind is elsewhere. Both count.

## Why one page

One page is small enough that I never skip it. A goal like "read for thirty minutes" turns into a debt on busy days. One page is a promise I can keep even when I overslept.

> Small rituals are how a day remembers who it belongs to.

## What I have been reading

- A collection of short essays I keep by the kettle.
- Poetry, because a single poem fits a single cup.
- Old letters, which feel like overhearing a conversation from another century.

The coffee goes cold most mornings. I have stopped minding.`,
  },
  {
    title: "What a slow morning is not",
    slug: "what-a-slow-morning-is-not",
    shortDescription: "It is not a luxury, a performance, or a five a.m. alarm. A short correction to my own earlier posts.",
    category: "essays",
    tags: ["slow-living", "habits"],
    series: "slow-mornings",
    publishedAt: "2026-03-17",
    behindThePost: "A reader asked whether slow mornings are only for people without children or long commutes. This is my answer.",
    content: `After the first two posts in this series, a few readers wrote to say the idea sounded lovely but impossible. They have early shifts, small children, or a bus at six. Fair.

So here is what I think a slow morning is not.

## It is not a luxury

A slow morning is not about time. It is about where your attention goes first. You can have five minutes and still give them to yourself instead of a feed.

## It is not a performance

The internet is full of beautiful mornings: linen, sunlight, a perfect cup. Mine involves a chipped mug and a radiator that clanks. The point is not how it looks.

## It is not an early alarm

> Waking up earlier to have more morning only moves the rush to a different hour.

## What it is

- One thing you do for yourself before you do things for others.
- A few minutes without a screen.
- Starting the day on purpose, even briefly.

If all you get is the time it takes the kettle to boil, that is still a slow morning.`,
  },
  {
    title: "Why I started writing in public again",
    slug: "why-i-started-writing-in-public-again",
    shortDescription: "Notes on fear, small audiences, and keeping a place on the internet that is just mine.",
    category: "projects",
    tags: ["writing", "learning"],
    series: "building-this-blog",
    publishedAt: "2026-04-06",
    authorNote: "The first entry in a series about building this blog.",
    content: `I used to write online, years ago, and then I stopped. Partly because life got busy, mostly because I got scared. Everything felt like it had to be clever, finished, and worth an audience's time.

This blog is my attempt to start again with lower stakes.

## A small audience is a feature

If ten people read something I write, that is ten more than a notebook in a drawer. Ten people can write back. Ten people is a conversation, not a broadcast.

## Owning the place

Social platforms change their rules, their feeds, and their moods. A personal site changes only when I change it. That stability makes it easier to write slowly.

> Write for the reader you would like to have dinner with, not the one you are trying to impress.

## What I want this place to be

- A record of what I was thinking about, so future me can find it.
- A place where reading is always free and quiet.
- Somewhere readers can leave a note without it turning into a comment war.

The rest of this series covers how I built it and what I changed after people started reading.`,
  },
  {
    title: "Choosing quiet over clever",
    slug: "choosing-quiet-over-clever",
    shortDescription: "The design decisions behind this blog, and the features I deliberately left out.",
    category: "projects",
    tags: ["writing", "tools", "learning"],
    series: "building-this-blog",
    publishedAt: "2026-05-02",
    behindThePost: "Most of the features I left out were things I had already half built.",
    content: `When you build your own blog, it is tempting to add everything. Likes, view counters, trending lists, pop-ups asking for an email address. I tried some of them and took most of them out again.

## What stayed

- Reading is free, with no sign-in and no wall.
- Readers can save pieces and come back to them.
- Comments are read before they are published, so the space stays kind.
- An RSS feed, because some people still read that way and I love them for it.

## What went

View counts went first. Seeing numbers next to each post changed how I felt about writing them. A quiet piece with few readers is not a failed piece.

Infinite scroll went next. An archive should have edges. You should be able to reach the end of it.

> A calm interface is mostly a list of things you decided not to build.

## The one rule

Every feature has to answer a simple question: does this help someone read, or does it help me feel measured? If it is the second, it does not ship.`,
  },
  {
    title: "What readers taught me in the first month",
    slug: "what-readers-taught-me-in-the-first-month",
    shortDescription: "The notes, questions, and corrections that changed how I write here.",
    category: "projects",
    tags: ["writing", "learning"],
    series: "building-this-blog",
    publishedAt: "2026-06-09",
    content: `A month after opening comments, I have learned more from readers than from anything I planned.

## People read on their phones, late at night

Most visits happen after nine in the evening, on small screens. So I made the text larger, cut the line length, and stopped putting important things in sidebars nobody sees.

## Short pieces get more replies

The longest essays get read. The shortest ones get answered. A short piece leaves room for the reader to finish the thought.

## Corrections are a gift

> A reader who corrects you has decided you are worth the effort.

Two readers pointed out a quote I had attributed to the wrong person. Another explained why a book I dismissed is better than I thought. All three were kind about it.

## Things I changed because of readers

- Added a note to every piece about why I wrote it.
- Made series easier to follow in order.
- Started replying to every comment, even briefly.

The blog is better because other people are in it.`,
  },
  {
    title: "Seneca on the shortness of the day",
    slug: "seneca-on-the-shortness-of-the-day",
    shortDescription: "Reading On the Shortness of Life two thousand years late, and finding it uncomfortably current.",
    category: "reading-notes",
    tags: ["books", "attention"],
    series: "a-reading-year",
    publishedAt: "2026-07-14",
    authorNote: "The first book in a year of reading old books slowly.",
    content: `Seneca wrote On the Shortness of Life around two thousand years ago, as a letter to a friend. His complaint is that life is not short; we just waste most of it. It is not a comfortable read.

## The argument

People guard their money carefully but give away their time to anyone who asks. They are busy without being occupied. They postpone living until some future moment that may never arrive.

> It is not that we have a short time to live, but that we waste a lot of it.

## What stung

He describes people who are always rushing to the next appointment and who cannot say what any of it was for. I recognised my calendar in that description.

## What I am trying

- Saying no to meetings that could be a message.
- Keeping one afternoon a week with nothing planned.
- Asking, before agreeing to something, whether I would do it today if it were today.

It is strange to be lectured by someone who died in the first century. It is stranger that he is right.`,
  },
  {
    title: "Montaigne and the permission to wander",
    slug: "montaigne-and-the-permission-to-wander",
    shortDescription: "The essayist who invented the essay never finished a thought, and that is why he is still worth reading.",
    category: "reading-notes",
    tags: ["books", "writing"],
    series: "a-reading-year",
    publishedAt: "2026-08-20",
    content: `Montaigne called his writings essais, which means attempts. He did not set out to prove anything. He set out to try thinking on paper, and he let the thinking wander wherever it went.

## Reading him slowly

A single essay can move from cannibals to his own kidney stones to the habits of Roman emperors in a few pages. At first it feels disorganised. After a while it feels honest. This is what a mind actually does.

> I am myself the matter of my book.

## What he gave me

Permission. Permission to write something that does not end with a lesson. Permission to change my mind in the middle of a paragraph. Permission to be the subject without being the hero.

## Essays worth starting with

- Of idleness, which is short and very kind.
- Of friendship, written after the death of his closest friend.
- Of experience, the last and longest, and the best.

I read one essay a week through the summer. I did not finish the book. Montaigne would not have minded.`,
  },
  {
    title: "What Walden is actually about",
    slug: "what-walden-is-actually-about",
    shortDescription: "It is not a manual for living in the woods. It is a long argument about what we owe our own attention.",
    category: "reading-notes",
    tags: ["books", "slow-living", "attention"],
    series: "a-reading-year",
    publishedAt: "2026-09-28",
    content: `Everyone thinks they know what Walden is about. A man goes to live alone in a cabin by a pond. In fact Thoreau's mother did his laundry, he walked into town often, and the cabin was a short stroll from the road.

That is usually told as a gotcha. I think it misses the point.

## The experiment

Thoreau wanted to see what was essential. Not to escape people, but to find out how much of ordinary life was habit rather than need.

> I went to the woods because I wished to live deliberately.

## The parts nobody quotes

There are long chapters on beans, on the depth of the pond, on ants fighting on a woodpile. These are the best parts. They are pure attention, a man looking at something small for a long time.

## What I took from it

- Simplicity is not about owning less. It is about wanting fewer things at once.
- You can live deliberately without moving anywhere.
- Long descriptions of beans are more interesting than they have any right to be.

It took me three months to finish. It was worth every week.`,
  },
  {
    title: "A notebook that actually helps",
    slug: "a-notebook-that-actually-helps",
    shortDescription: "Simple ways to capture unfinished thoughts, article sparks, and patterns worth revisiting.",
    category: "life",
    tags: ["tools", "writing", "habits"],
    publishedAt: "2026-10-15",
    authorNote: "The question I get asked most often, answered at last.",
    content: `A useful notebook is not an archive of perfect ideas. It is a place where half-shaped observations can wait long enough to become useful.

I have tried apps, systems, and elaborate methods. What stuck is very plain.

## One notebook, always

Not one for work and one for life. One. If I have to decide where something goes, I will not write it down.

## Date every page

Most of my notes are useless on their own. With a date, they become a diary of what I was paying attention to.

## Leave the last page for an index

> A notebook you cannot search is a notebook you will not reread.

Once a notebook is full, I spend an evening reading it and listing the few things worth keeping on the last page.

## What goes in

- Sentences from books, with the page number.
- Questions I do not have time to answer yet.
- Overheard lines, small observations, odd street signs.
- Ideas for posts, most of which never become posts.

It does not have to be beautiful. It has to be open.`,
  },
  {
    title: "Getting lost on purpose",
    slug: "getting-lost-on-purpose",
    shortDescription: "On walking an unfamiliar city without a map, and what you see when you stop navigating.",
    category: "travel",
    tags: ["walking", "attention"],
    publishedAt: "2026-11-22",
    behindThePost: "Written on the train home, in a notebook that is now mostly coffee stains.",
    content: `On the second day of a short trip, my phone died. I had no map and no charger, and the hotel was somewhere vaguely east. I could have panicked. Instead I walked.

## What changes without a map

You start reading the city instead of the screen. Street names, the slope of the hill, the direction most people seem to be walking. You ask for directions and end up in a conversation.

## The detours

I found a bakery that was not on any list. I found a small park where old men were playing a board game I did not recognise. I found my way back to the hotel three hours later, tired and happier than the day before.

> You only really see a place once you stop trying to get somewhere in it.

## How to do it on purpose

- Leave the phone in your bag for one afternoon.
- Pick a direction and turn whenever something catches your eye.
- Carry the hotel's address on paper, just in case.

I charge my phone every night now. But on every trip, I give one afternoon to being lost.`,
  },
  {
    title: "The year in small things",
    slug: "the-year-in-small-things",
    shortDescription: "A short list of the ordinary moments that made this year, scheduled to go out at the end of December.",
    category: "essays",
    tags: ["attention", "writing"],
    publishedAt: "2026-12-28",
    content: `This one is scheduled to publish at the end of the year.

## Small things

- The first warm morning in March.
- A letter from a reader who started keeping a notebook.
- Finishing Walden on a bus.
- Getting lost, and then found.

> A year is made of days you will never remember and a few you will never forget.

Thank you for reading.`,
  },
  {
    title: "On doing one thing at a time",
    slug: "on-doing-one-thing-at-a-time",
    shortDescription: "An unfinished draft about single-tasking.",
    category: "essays",
    tags: ["attention", "habits"],
    publishedAt: null,
    status: PostStatus.DRAFT,
    content: `Draft. Start with the story about burning the rice while answering an email.

## Notes

- Multitasking is mostly switching, and switching has a cost.
- Try one week of closing every tab but one.`,
  },
];

function readingTime(content: string) {
  return Math.max(1, Math.ceil(content.split(/\s+/).length / 200));
}

async function main() {
  if ((await prisma.post.count()) > 0) {
    throw new Error(
      "The blog already has posts. This seed only fills an empty blog; wipe the content tables first.",
    );
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Tejaswi", role: UserRole.ADMIN, bio: "Writes this blog." },
    create: {
      email: adminEmail,
      name: "Tejaswi",
      role: UserRole.ADMIN,
      bio: "Writes this blog.",
    },
  });

  // Display-only reader profiles. They have no Supabase login.
  const readerUsers = await Promise.all(
    readers.map((reader) =>
      prisma.user.upsert({
        where: { email: reader.email },
        update: { name: reader.name },
        create: { ...reader, role: UserRole.READER },
      }),
    ),
  );

  await prisma.category.createMany({ data: categories });
  await prisma.tag.createMany({ data: tags });
  await prisma.series.createMany({ data: series });

  const created: Record<string, string> = {};

  for (const post of posts) {
    const row = await prisma.post.create({
      data: {
        title: post.title,
        slug: post.slug,
        shortDescription: post.shortDescription,
        content: post.content,
        status: post.status ?? PostStatus.PUBLISHED,
        featured: post.featured ?? false,
        pinned: post.pinned ?? false,
        readingTimeMinutes: readingTime(post.content),
        publishedAt: post.publishedAt ? new Date(`${post.publishedAt}T08:00:00Z`) : null,
        authorNote: post.authorNote,
        behindThePost: post.behindThePost,
        author: { connect: { id: admin.id } },
        category: { connect: { slug: post.category } },
        series: post.series ? { connect: { slug: post.series } } : undefined,
        tags: {
          create: post.tags.map((slug) => ({ tag: { connect: { slug } } })),
        },
      },
    });
    created[post.slug] = row.id;
  }

  const [mira, arjun, lena, kofi] = readerUsers;

  async function comment(
    slug: string,
    userId: string,
    content: string,
    status: CommentStatus = CommentStatus.APPROVED,
    parentId?: string,
  ) {
    const row = await prisma.comment.create({
      data: { postId: created[slug], userId, content, status, parentId },
    });
    return row.id;
  }

  const noticing = await comment(
    "the-gentle-art-of-noticing",
    mira.id,
    "I tried the third exercise for a week. Writing down one detail a day made the week feel twice as long, in a good way.",
  );
  await comment(
    "the-gentle-art-of-noticing",
    admin.id,
    "That is exactly what happened to me. Thank you for trying it and telling me.",
    CommentStatus.APPROVED,
    noticing,
  );
  await comment(
    "the-gentle-art-of-noticing",
    kofi.id,
    "The light on the kitchen wall. I have one of those too and had never thought about it until now.",
  );

  const firstHour = await comment(
    "the-first-hour-belongs-to-no-one",
    arjun.id,
    "I have a toddler, so my first hour belongs very much to someone. But the phone-in-another-room part still works.",
  );
  await comment(
    "the-first-hour-belongs-to-no-one",
    lena.id,
    "Same here. Even ten minutes before the house wakes up makes a difference.",
    CommentStatus.APPROVED,
    firstHour,
  );

  await comment(
    "choosing-quiet-over-clever",
    lena.id,
    "Thank you for not showing view counts. It makes me want to read the quiet pieces too.",
  );

  const seneca = await comment(
    "seneca-on-the-shortness-of-the-day",
    kofi.id,
    "The line about guarding money but not time has stayed with me all week.",
  );
  await comment(
    "seneca-on-the-shortness-of-the-day",
    admin.id,
    "It is the line I think about most too. Every time I accept a meeting.",
    CommentStatus.APPROVED,
    seneca,
  );

  await comment(
    "a-notebook-that-actually-helps",
    mira.id,
    "The index on the last page is such a simple idea. Starting it tonight.",
  );
  await comment(
    "getting-lost-on-purpose",
    arjun.id,
    "This is how I found my favourite cafe in Kyoto. No plan, just a turn I would not normally take.",
  );

  // A couple waiting in the admin moderation queue, and one already hidden.
  await comment(
    "what-walden-is-actually-about",
    lena.id,
    "I gave up on Walden twice. Maybe the beans chapter is the way back in.",
    CommentStatus.PENDING,
  );
  await comment(
    "montaigne-and-the-permission-to-wander",
    mira.id,
    "Which translation are you reading? I found the older one hard going.",
    CommentStatus.PENDING,
  );
  await comment(
    "why-i-started-writing-in-public-again",
    kofi.id,
    "Check out my site for cheap followers!!",
    CommentStatus.HIDDEN,
  );

  const reactionPlan: [string, ReactionType[]][] = [
    ["the-gentle-art-of-noticing", ["INSPIRING", "THOUGHTFUL", "RELATABLE", "LIKE"]],
    ["the-first-hour-belongs-to-no-one", ["RELATABLE", "USEFUL", "RELATABLE"]],
    ["coffee-light-and-a-page-of-something", ["LIKE", "RELATABLE"]],
    ["what-a-slow-morning-is-not", ["THOUGHTFUL", "USEFUL"]],
    ["choosing-quiet-over-clever", ["THOUGHTFUL", "INSPIRING", "LIKE"]],
    ["seneca-on-the-shortness-of-the-day", ["THOUGHTFUL", "THOUGHTFUL", "USEFUL"]],
    ["a-notebook-that-actually-helps", ["USEFUL", "USEFUL", "LIKE", "INSPIRING"]],
    ["getting-lost-on-purpose", ["INSPIRING", "LIKE"]],
  ];

  await prisma.reaction.createMany({
    data: reactionPlan.flatMap(([slug, types]) =>
      types.map((type, i) => ({
        postId: created[slug],
        userId: readerUsers[i].id,
        type,
      })),
    ),
  });

  // Gives the admin's own reader dashboard (/login) something to show.
  await prisma.savedPost.createMany({
    data: ["what-walden-is-actually-about", "montaigne-and-the-permission-to-wander"].map(
      (slug) => ({ postId: created[slug], userId: admin.id }),
    ),
  });

  await prisma.newsletterSubscriber.createMany({
    data: [
      ...readers,
      { name: "Priya Nair", email: "priya.nair@example.com" },
    ],
  });

  console.log(
    `Seeded ${posts.length} posts, ${categories.length} categories, ${tags.length} tags, ${series.length} series and ${readers.length} reader profiles.`,
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
