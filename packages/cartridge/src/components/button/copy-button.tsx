import { Check, Copy } from "lucide-react";
import { useEffect, useState, type ReactNode, type RefAttributes } from "react";
import { useStrings } from "../../provider/ui-provider";
import type { Size, Variant } from "../../vocabulary";
import { toastQueue } from "../toast";
import { Button } from "./button";

export interface CopyButtonProps extends RefAttributes<HTMLButtonElement> {
  /** What lands on the clipboard */
  text: string;
  /** Words on the button. Without them it's an icon. */
  children?: ReactNode;
  /** Names the button when it's an icon, such as "Copy the link". Says "Copy" by itself. */
  "aria-label"?: string;
  /**
   * How strong it looks
   * @default "ghost"
   */
  variant?: Variant;
  /**
   * How big it is
   * @default "sm"
   */
  size?: Size;
  /** Can't be pressed */
  isDisabled?: boolean;
  className?: string;
}

/**
 * Copies a text, such as a link or a key, and shows that it did. A `CodeBlock` has one already.
 *
 * @example
 * <InputGroup>
 *   <TextField aria-label="Link" value="https://example.com/join/8f2k" isReadOnly />
 *   <CopyButton text="https://example.com/join/8f2k" variant="outline" size="md" />
 * </InputGroup>
 *
 * @example
 * <CopyButton text="Roof repair, $2,140" variant="outline">Copy summary</CopyButton>
 */
export function CopyButton({
  text,
  children,
  "aria-label": label,
  variant = "ghost",
  size = "sm",
  ...props
}: CopyButtonProps) {
  const strings = useStrings();
  const [isCopied, setCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const look = {
    ...props,
    variant,
    size,
    onPress: async () => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        toastQueue.add(strings.actionFailed, { tone: "danger" });
      }
    },
  };
  const Icon = isCopied ? Check : Copy;
  const icon = <Icon size={16} aria-hidden="true" />;
  return children ? (
    <Button {...look}>
      {icon}
      {isCopied ? strings.copiedLabel : children}
    </Button>
  ) : (
    <Button
      {...look}
      isIconOnly
      aria-label={isCopied ? strings.copiedLabel : (label ?? strings.copyLabel)}
    >
      {icon}
    </Button>
  );
}
