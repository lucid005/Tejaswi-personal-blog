import Link from "next/link";
import {
  deleteTopicAction,
  type TopicKind,
} from "@/app/admin/(dashboard)/topics/actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
import TopicForm from "@/components/admin/TopicForm";
import * as ui from "@/components/admin/ui";

type Topic = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  postCount: number;
};

const words: Record<TopicKind, { one: string; many: string; path: string }> = {
  category: { one: "category", many: "Categories", path: "category" },
  tag: { one: "tag", many: "Tags", path: "tag" },
  series: { one: "series", many: "Series", path: "series" },
};

/** The admin page for one kind of topic: add one, then rename or delete each. */
export default function TopicList({
  items,
  kind,
}: {
  items: Topic[];
  kind: TopicKind;
}) {
  const { one, many, path } = words[kind];
  const withDescription = kind !== "tag";

  return (
    <section>
      <h1 className={ui.pageTitle}>{many}</h1>

      <div className={`${ui.panel} mt-8 grid gap-4 p-5`}>
        <h2 className={ui.sectionTitle}>Add a {one}</h2>
        <TopicForm
          kind={kind}
          submitLabel={`Add ${one}`}
          withDescription={withDescription}
        />
      </div>

      {items.length === 0 ? (
        <p className={`${ui.hint} mt-8`}>No {many.toLowerCase()} yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-hairline border-y border-hairline">
          {items.map((item) => (
            <li key={item.id} className="py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/${path}/${item.slug}`}
                    className="font-serif text-2xl leading-tight text-ink hover:text-accent"
                  >
                    {item.name}
                  </Link>
                  <p className={`${ui.meta} mt-1`}>
                    {item.postCount === 1
                      ? "1 post"
                      : `${item.postCount} posts`}
                  </p>
                  {item.description ? (
                    <p className="mt-2 max-w-[64ch] text-[15px] leading-6 text-muted">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                {kind === "category" && item.postCount > 0 ? (
                  <p className={ui.hint}>
                    Move its posts to another category to delete it.
                  </p>
                ) : (
                  <form action={deleteTopicAction}>
                    <input name="kind" type="hidden" value={kind} />
                    <input name="id" type="hidden" value={item.id} />
                    <ConfirmButton
                      className={ui.dangerButton}
                      message={`Delete the ${one} "${item.name}"?${
                        item.postCount > 0
                          ? ` ${item.postCount === 1 ? "Its post stays" : `Its ${item.postCount} posts stay`}, just without this ${one}.`
                          : ""
                      }`}
                    >
                      Delete
                    </ConfirmButton>
                  </form>
                )}
              </div>
              <details className="mt-3">
                <summary className={`${ui.meta} cursor-pointer hover:text-ink`}>
                  Rename or edit
                </summary>
                <div className="mt-4 max-w-2xl">
                  <TopicForm
                    item={item}
                    kind={kind}
                    submitLabel="Save"
                    withDescription={withDescription}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
