import { Upload } from "lucide-react";
import { useId, useState, type ReactNode, type RefAttributes } from "react";
import {
  DropZone,
  type FileDropItem,
  Group,
  type GroupProps,
} from "react-aria-components";
import { useStrings } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { FileButton } from "../button";
import type { FieldProps } from "../field/field";

export interface FileFieldProps
  extends
    Omit<GroupProps, "children" | "className" | "onChange">,
    FieldProps,
    RefAttributes<HTMLDivElement> {
  /** The files someone picked or dropped. You send them, and show each as an `Attachment` in the children. */
  onChange?: (files: File[]) => void;
  /** Endings or types to take, such as `[".csv"]` or `["image/*"]`. Others are turned down with a message. Check the files on your server too. */
  acceptedFileTypes?: string[];
  /** Takes several files at once */
  allowsMultiple?: boolean;
  /** The files so far, each as an `Attachment` */
  children?: ReactNode;
  className?: string;
}

const isAccepted = (file: File, types?: string[]) =>
  !types?.length ||
  types.some((type) =>
    type.startsWith(".")
      ? file.name.toLowerCase().endsWith(type.toLowerCase())
      : type.endsWith("/*")
        ? file.type.startsWith(type.slice(0, -1))
        : file.type === type,
  );

/**
 * Files to pick or drop, in a form. For only a button use `FileButton`; for one picture that stays
 * on show use `ImageField`.
 *
 * @example
 * <FileField
 *   label="Receipts"
 *   description="PDF or a photo, 10 MB at most"
 *   acceptedFileTypes={[".pdf", "image/*"]}
 *   allowsMultiple
 *   onChange={(files) => console.log(files.length)}
 * >
 *   <Attachment title="roof.pdf" detail="2 MB" onRemove={() => console.log("away")} />
 * </FileField>
 */
export function FileField({
  label,
  description,
  errorMessage,
  onChange,
  acceptedFileTypes,
  allowsMultiple = false,
  children,
  className,
  ...props
}: FileFieldProps) {
  const strings = useStrings();
  const id = useId();
  const [isWrong, setWrong] = useState(false);
  const problem = isWrong ? strings.wrongFile : props.isInvalid && errorMessage;
  const helpId = `${id}-help`;

  const take = (files: File[]) => {
    const fitting = files.filter((file) => isAccepted(file, acceptedFileTypes));
    setWrong(fitting.length < files.length);
    if (fitting.length) onChange?.(allowsMultiple ? fitting : fitting.slice(0, 1));
  };

  return (
    <Group
      {...(label && { "aria-labelledby": `${id}-label` })}
      {...((description || problem) && { "aria-describedby": helpId })}
      {...props}
      className={cx("ct-file-field", className)}
    >
      {({ isDisabled }) => (
        <>
          {label && (
            <span id={`${id}-label`} className="ct-field__label">
              {label}
            </span>
          )}
          <DropZone
            isDisabled={isDisabled}
            aria-label={typeof label === "string" ? label : undefined}
            className="ct-file-field__zone"
            getDropOperation={() => "copy"}
            onDrop={async ({ items }) => {
              const dropped = items.filter(
                (item): item is FileDropItem => item.kind === "file",
              );
              take(await Promise.all(dropped.map((item) => item.getFile())));
            }}
          >
            <Upload size={20} className="ct-file-field__icon" aria-hidden="true" />
            <FileButton
              size="sm"
              isDisabled={isDisabled}
              acceptedFileTypes={acceptedFileTypes}
              allowsMultiple={allowsMultiple}
              onChange={take}
            >
              {allowsMultiple ? strings.pickFilesLabel : strings.pickFileLabel}
            </FileButton>
            <span className="ct-file-field__drop">
              {allowsMultiple ? strings.dropFilesLabel : strings.dropFileLabel}
            </span>
          </DropZone>
          {(description || problem) && (
            <span
              id={helpId}
              className={problem ? "ct-field__error" : "ct-field__description"}
              role={problem ? "alert" : undefined}
            >
              {problem || description}
            </span>
          )}
          {children}
        </>
      )}
    </Group>
  );
}
