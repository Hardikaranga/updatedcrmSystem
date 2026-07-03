import clsx from "clsx";

const sizes = { sm: "h-7 w-7 text-xs", md: "h-9 w-9 text-sm", lg: "h-12 w-12 text-base" };

export default function Avatar({ src, name = "", size = "md", className }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={clsx("rounded-full object-cover ring-1 ring-black/5 dark:ring-white/10", sizes[size], className)}
      />
    );
  }
  return (
    <div
      className={clsx(
        "flex items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-800 ring-1 ring-black/5 dark:bg-primary-950/50 dark:text-primary-300 dark:ring-white/10",
        sizes[size],
        className
      )}
    >
      {initials || "?"}
    </div>
  );
}
