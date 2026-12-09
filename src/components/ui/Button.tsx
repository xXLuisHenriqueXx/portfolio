import { useRef, type Ref } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@src/lib/utils";
import { useMagnetic } from "@src/hooks/useMagnetic";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent rounded-full bg-clip-padding text-sm font-medium whitespace-nowrap cursor-pointer transition-[transform,background-color,border-color,color,opacity] duration-200 ease-out outline-none select-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:not-aria-[haspopup]:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "bg-card hover:bg-primary hover:text-primary-foreground border-border hover:border-primary/60",
        ghost: "hover:bg-primary/10 hover:text-primary",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "gap-2 h-12 px-4",
        icon: "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    magnetic?: boolean;
    ref?: Ref<HTMLButtonElement>;
  };

function mergeRefs(
  localRef: React.RefObject<HTMLButtonElement | null>,
  externalRef?: Ref<HTMLButtonElement>,
) {
  return (node: HTMLButtonElement | null) => {
    localRef.current = node;
    if (!externalRef) return;
    if (typeof externalRef === "function") {
      externalRef(node);
    } else {
      (externalRef as React.MutableRefObject<HTMLButtonElement | null>).current =
        node;
    }
  };
}

function Button({
  className,
  variant = "default",
  size = "default",
  magnetic = false,
  ref,
  ...props
}: ButtonProps) {
  const internalRef = useRef<HTMLButtonElement | null>(null);
  useMagnetic(internalRef, { enabled: magnetic });

  return (
    <ButtonPrimitive
      ref={mergeRefs(internalRef, ref)}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
