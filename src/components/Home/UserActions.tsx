import { useTranslation } from "react-i18next";
import { buttonVariants } from "@src/components/ui/Button";
import { cn } from "@src/lib/utils";
import type { HomeButton } from "@src/static/data/Home.data";

export type UserActionsTheme = "question" | "answer";

interface UserActionsProps {
  items: HomeButton[];
  theme: UserActionsTheme;
  interactive: boolean;
  hoveredKey: string | null;
  focusedKey: string | null;
  onHoverKey?: (key: string | null) => void;
  onFocusKey?: (key: string | null) => void;
}

const UserActions = ({
  items,
  theme,
  interactive,
  hoveredKey,
  focusedKey,
  onHoverKey,
  onFocusKey,
}: UserActionsProps) => {
  const { t } = useTranslation();
  const isAnswer = theme === "answer";

  return (
    <div className="flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:max-w-lg sm:flex-row">
      {items.map(({ href, label, variant, action }) => {
        const isHovered = hoveredKey === label;
        const isFocused = focusedKey === label;
        const isPrimaryButton = variant === "default";

        const colorClasses = isAnswer
          ? isPrimaryButton
            ? cn(
                "bg-primary-foreground! text-primary! border-primary-foreground! hover:bg-primary-foreground/90!",
                isHovered && "opacity-90",
              )
            : cn(
                "bg-transparent! text-primary-foreground! border-primary-foreground/45! hover:bg-primary-foreground/12! hover:border-primary-foreground!",
                isHovered &&
                  "bg-primary-foreground/12! border-primary-foreground!",
              )
          : isPrimaryButton
            ? cn(
                "bg-primary! text-primary-foreground! border-primary! hover:bg-primary/90!",
                isHovered && "opacity-90",
              )
            : cn(
                "bg-transparent! text-foreground! border-foreground/30! hover:bg-foreground/10! hover:border-foreground!",
                isHovered && "bg-foreground/10! border-foreground!",
              );

        const focusClasses = isAnswer
          ? cn(
              "focus-visible:outline-2! focus-visible:outline-offset-4! focus-visible:outline-primary-foreground!",
              isFocused &&
                "outline-2! outline-offset-4! outline-primary-foreground!",
            )
          : cn(
              "focus-visible:outline-2! focus-visible:outline-offset-4! focus-visible:outline-foreground!",
              isFocused && "outline-2! outline-offset-4! outline-foreground!",
            );

        const sharedClassName = cn(
          buttonVariants({ variant }),
          "flex-1 cursor-pointer px-6 min-h-12",
          colorClasses,
          focusClasses,
        );

        if (!interactive) {
          return (
            <span key={label} aria-hidden="true" className={sharedClassName}>
              {t(label)}
            </span>
          );
        }

        return (
          <a
            key={label}
            href={href}
            onClick={(event) => {
              event.preventDefault();
              action();
            }}
            onMouseEnter={() => onHoverKey?.(label)}
            onMouseLeave={() => onHoverKey?.(null)}
            onFocus={() => onFocusKey?.(label)}
            onBlur={() => onFocusKey?.(null)}
            className={sharedClassName}
          >
            {t(label)}
          </a>
        );
      })}
    </div>
  );
};

export default UserActions;
