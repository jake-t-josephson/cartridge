import { FileTrigger, Group, type GroupProps } from "react-aria-components";
import { useId, type RefAttributes } from "react";
import { cx } from "../../utils/cx";
import { Button } from "../button";
import type { FieldProps } from "../field/field";
import { useStrings } from "../../provider/ui-provider";

export interface ImageFieldProps
  extends
    Omit<GroupProps, "children" | "className" | "onChange">,
    Omit<FieldProps, "errorMessage">,
    RefAttributes<HTMLDivElement> {
  /** Address of the picture now. Leave out when there is none. */
  src?: string | null;
  /** The picture someone chose, or `null` when they remove it. You upload it and set `src`. */
  onChange?: (file: File | null) => void;
  /** While you upload it */
  isPending?: boolean;
  className?: string;
}

/**
 * Pick one picture, such as a book's cover. On a phone it offers the camera too. To put
 * pictures between words, use `Editor`.
 *
 * @example
 * <ImageField label="Cover" onChange={(file) => console.log(file?.name)} />
 */
export function ImageField({
  label,
  description,
  src,
  onChange,
  isPending,
  className,
  ...props
}: ImageFieldProps) {
  const strings = useStrings();
  const id = useId();
  return (
    <Group
      {...(label && { "aria-labelledby": `${id}-label` })}
      {...(description && { "aria-describedby": `${id}-help` })}
      {...props}
      className={cx("ct-image-field", className)}
    >
      {({ isDisabled }) => (
        <>
          {label && (
            <span id={`${id}-label`} className="ct-field__label">
              {label}
            </span>
          )}
          {src && <img src={src} alt="" className="ct-image-field__image" />}
          <div className="ct-image-field__actions">
            <FileTrigger
              acceptedFileTypes={["image/*"]}
              onSelect={(files) => files?.[0] && onChange?.(files[0])}
            >
              <Button
                size="sm"
                variant="outline"
                isPending={isPending}
                isDisabled={isDisabled}
              >
                {src ? strings.changePictureLabel : strings.addPictureLabel}
              </Button>
            </FileTrigger>
            {src && (
              <Button
                size="sm"
                variant="ghost"
                isDisabled={isDisabled || isPending}
                onPress={() => onChange?.(null)}
              >
                {strings.removeLabel}
              </Button>
            )}
          </div>
          {description && (
            <span id={`${id}-help`} className="ct-field__description">
              {description}
            </span>
          )}
        </>
      )}
    </Group>
  );
}
