import { useRun } from "../../utils/use-run";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { useStrings } from "../../provider/ui-provider";
import { Alert } from "../alert/alert";
import { Button } from "../button/button";
import { Stack } from "../stack";
import { BusyContext, Dialog, TypedContext, type DialogProps } from "./dialog";

export interface FormDialogProps extends Omit<
  DialogProps,
  "children" | "actions" | "isFullScreen" | "isTitleHidden" | "onSubmit" | "role"
> {
  /** The fields. They are spaced for you. */
  children: ReactNode;
  /** Name the action, such as "Add account" */
  submitLabel: string;
  /** Names the button that closes it without doing anything */
  cancelLabel?: string;
  /** Another button, on the left, such as one that deletes what is being edited */
  extraAction?: ReactNode;
  /** While something needed is missing. Prefer `isRequired` on the fields, which says what. */
  isDisabled?: boolean;
  /** Gets what was filled in, by each field's `name`. Return a promise to show progress. It closes when that works, and stays open and says so when it doesn't. */
  onSubmit: (form: FormData) => unknown;
}

/**
 * Fill something in and save it: a `Dialog` around a form, with its Cancel and main button.
 * Give each field a `name`, or keep their values yourself. To ask about one action, use
 * `AlertDialog`. Once something is typed, a press outside no longer closes it; Cancel, the X and Escape do.
 *
 * @example
 * <FormDialog
 *   title="Add account"
 *   submitLabel="Add"
 *   isOpen={false}
 *   onOpenChange={(isOpen) => console.log(isOpen)}
 *   onSubmit={async (form) => { console.log(form.get("name")); }}
 * >
 *   <TextField label="Name" name="name" isRequired />
 *   <NumberField label="Balance" name="balance" />
 * </FormDialog>
 */
export function FormDialog({
  children,
  submitLabel,
  cancelLabel,
  extraAction,
  isDisabled,
  onSubmit,
  ...props
}: FormDialogProps) {
  const [isPending, setPending] = useState(false);
  const typed = useRef(false);
  return (
    <BusyContext value={isPending}>
      <TypedContext value={typed}>
        <Dialog {...props}>
          {({ close }) => (
            <DialogForm
              {...{ submitLabel, cancelLabel, extraAction, isDisabled, onSubmit }}
              {...{ close, isPending, setPending, typed }}
            >
              {children}
            </DialogForm>
          )}
        </Dialog>
      </TypedContext>
    </BusyContext>
  );
}

interface DialogFormProps extends Pick<
  FormDialogProps,
  "children" | "submitLabel" | "cancelLabel" | "extraAction" | "isDisabled" | "onSubmit"
> {
  close: () => void;
  isPending: boolean;
  setPending: (isPending: boolean) => void;
  typed: RefObject<boolean>;
}

function DialogForm({
  children,
  submitLabel,
  cancelLabel,
  extraAction,
  isDisabled,
  onSubmit,
  close,
  isPending,
  setPending,
  typed,
}: DialogFormProps) {
  const strings = useStrings();
  const { hasFailed, run } = useRun(setPending);

  useEffect(() => {
    typed.current = false;
  }, [typed]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.stopPropagation();
    const form = event.currentTarget;
    void run(async () => {
      await onSubmit(new FormData(form));
      close();
    });
  }

  return (
    <form
      onSubmit={submit}
      onChange={() => {
        typed.current = true;
      }}
    >
      <Stack>
        {children}
        {hasFailed && <Alert tone="danger">{strings.actionFailed}</Alert>}
      </Stack>
      <div className="ct-dialog__actions">
        {extraAction && <div className="ct-dialog__extra">{extraAction}</div>}
        <Button variant="outline" isDisabled={isPending} onPress={close}>
          {cancelLabel ?? strings.cancelLabel}
        </Button>
        <Button type="submit" isDisabled={isDisabled} isPending={isPending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
