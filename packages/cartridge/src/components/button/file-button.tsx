import { FileTrigger } from "react-aria-components";
import { useContext, type ReactNode, type RefAttributes } from "react";
import type { Size, Variant } from "../../vocabulary";
import { Button, ButtonLookContext } from "./button";

export interface FileButtonProps extends RefAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** The files someone picked. Runs only when there is at least one. */
  onChange: (files: File[]) => void;
  /** Endings or types to offer, such as `[".csv"]` or `["image/*"]`. Check the files too: people can still pick others. */
  acceptedFileTypes?: string[];
  /** Lets people choose several files at once */
  allowsMultiple?: boolean;
  /**
   * How strong it looks
   * @default "outline"
   */
  variant?: Variant;
  /** How big it is */
  size?: Size;
  /** While you read or upload them */
  isPending?: boolean;
  /** Can't be pressed */
  isDisabled?: boolean;
  className?: string;
}

/**
 * Opens the device's file picker, such as for an import. For one picture that stays on show use
 * `ImageField`.
 *
 * @example
 * <FileButton acceptedFileTypes={[".csv"]} onChange={([file]) => console.log(file?.name)}>
 *   Pick a file
 * </FileButton>
 */
export function FileButton({
  onChange,
  acceptedFileTypes,
  allowsMultiple,
  variant,
  ...props
}: FileButtonProps) {
  const group = useContext(ButtonLookContext);
  return (
    <FileTrigger
      acceptedFileTypes={acceptedFileTypes}
      allowsMultiple={allowsMultiple}
      onSelect={(files) => files?.length && onChange([...files])}
    >
      <Button {...props} variant={variant ?? group.variant ?? "outline"} />
    </FileTrigger>
  );
}
