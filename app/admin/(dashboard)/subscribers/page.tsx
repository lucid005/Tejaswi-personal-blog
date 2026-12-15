import { removeSubscriberAction } from "@/app/admin/(dashboard)/subscribers/actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
import * as ui from "@/components/admin/ui";
import { formatPostDate } from "@/lib/posts";
import { prisma } from "@/lib/prisma";

export default async function AdminSubscribersPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <section>
      <h1 className={ui.pageTitle}>Subscribers</h1>
      <p className={`${ui.hint} mt-4 max-w-[60ch]`}>
        People who signed up in the footer to hear about new posts. The site
        does not send emails yet.
      </p>
      {subscribers.length === 0 ? (
        <p className={`${ui.hint} mt-8`}>No one has signed up yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-hairline border-y border-hairline">
          {subscribers.map((subscriber) => (
            <li
              key={subscriber.id}
              className="grid grid-cols-[1fr_auto] items-baseline gap-4 py-4 max-[640px]:grid-cols-1"
            >
              <div className="min-w-0">
                <p className="font-serif text-xl leading-tight text-ink">
                  {subscriber.name || "No name given"}
                </p>
                <p className="mt-1 text-[15px] text-muted">
                  {subscriber.email}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className={ui.meta}>
                  {subscriber.active
                    ? `Joined ${formatPostDate(subscriber.createdAt)}`
                    : `Left ${formatPostDate(subscriber.updatedAt)}`}
                </p>
                {subscriber.active ? (
                  <form action={removeSubscriberAction}>
                    <input name="subscriberId" type="hidden" value={subscriber.id} />
                    <ConfirmButton
                      className={ui.dangerButton}
                      message={`Take ${subscriber.email} off the newsletter? They can sign up again any time.`}
                    >
                      Remove
                    </ConfirmButton>
                  </form>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
