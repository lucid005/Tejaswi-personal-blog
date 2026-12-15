"use client";

/** A submit button that asks before going ahead, for things that cannot be undone. */
export default function ConfirmButton({
  children,
  className,
  message,
}: {
  children: React.ReactNode;
  className: string;
  message: string;
}) {
  return (
    <button
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
      type="submit"
    >
      {children}
    </button>
  );
}
