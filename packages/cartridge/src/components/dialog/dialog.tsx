import {
  Button,
  Dialog as RACDialog,
  type DialogProps as RACDialogProps,
  DialogTrigger as RACDialogTrigger,
  type DialogTriggerProps as RACDialogTriggerProps,
  Heading,
  Modal,
  ModalOverlay,
  type ModalOverlayProps,
  composeRenderProps,
} from "react-aria-components";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
  type RefAttributes,
  type RefObject,
} from "react";
import { ChevronLeft, X } from "lucide-react";
import { useStrings, useScopeAttrs } from "../../provider/ui-provider";
import { cx } from "../../utils/cx";
import { ShellSlots } from "../../utils/shell-slots";
import { useOpenChange } from "../../utils/use-open-change";
import { ButtonLookContext } from "../button/button";

export const InDialogContext = createContext(false);

/** Keeps the `Dialog` right inside it open while it saves. */
export const BusyContext = createContext(false);

/** Says whether the `Dialog` right inside it holds something typed, which a slip may not throw away. */
export const TypedContext = createContext<RefObject<boolean> | null>(null);

const DRAG_TO_CLOSE = 80;
const NO_SLOTS = { actions: null, side: null };

function useSheetDrag(isOn: boolean, close: () => void) {
  const start = useRef<number | null>(null);
  const panelOf = (e: PointerEvent<HTMLElement>) =>
    e.currentTarget.closest<HTMLElement>(".ct-dialog-panel");
  const distance = (e: PointerEvent) => Math.max(0, e.clientY - (start.current ?? 0));

  function end(e: PointerEvent<HTMLElement>, isDone: boolean) {
    if (start.current === null) return;
    const panel = panelOf(e);
    const isFar = isDone && distance(e) > DRAG_TO_CLOSE;
    start.current = null;
    panel?.removeAttribute("data-dragging");
    if (isFar) close();
    requestAnimationFrame(() => {
      if (!panel?.hasAttribute("data-exiting")) panel?.style.removeProperty("--ct-drag");
    });
  }

  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      const handle = e.currentTarget.querySelector<HTMLElement>(".ct-dialog__handle");
      if (!isOn || !e.isPrimary || !handle?.offsetParent) return;
      if ((e.target as Element).closest("button")) return;
      start.current = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
      panelOf(e)?.setAttribute("data-dragging", "");
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      if (start.current === null) return;
      panelOf(e)?.style.setProperty("--ct-drag", `${distance(e)}px`);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      end(e, true);
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => {
      end(e, false);
    },
  };
}

function DialogHeader({
  title,
  picture,
  showClose,
  isTitleHidden,
  isDraggable,
  isBusy,
  onBack,
  close,
  canDrop,
}: {
  title: ReactNode;
  picture: ReactNode;
  showClose: boolean;
  isTitleHidden: boolean;
  isDraggable: boolean;
  isBusy: boolean;
  onBack?: () => void;
  close: () => void;
  canDrop: () => boolean;
}) {
  const strings = useStrings();
  const drag = useSheetDrag(isDraggable, () => canDrop() && close());
  const header = useRef<HTMLDivElement>(null);
  const step = useRef({ title, isDeeper: !!onBack });
  useEffect(() => {
    const isDeeper = !!onBack;
    if (step.current.title === title && step.current.isDeeper === isDeeper) return;
    step.current = { title, isDeeper };
    if (document.activeElement !== document.body) return;
    const dialog = header.current?.closest<HTMLElement>(".ct-dialog");
    (dialog?.querySelector<HTMLElement>('[role="menu"]') ?? dialog)?.focus();
  });
  return (
    <div
      ref={header}
      className="ct-dialog__header"
      data-title-hidden={isTitleHidden || undefined}
      data-picture={picture ? "" : undefined}
      {...drag}
    >
      {isDraggable && <div className="ct-dialog__handle" aria-hidden="true" />}
      {picture && <div className="ct-dialog__picture">{picture}</div>}
      {onBack && (
        <Button
          aria-label={strings.backLabel}
          className="ct-dialog__back"
          isDisabled={isBusy}
          onPress={onBack}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </Button>
      )}
      <Heading slot="title" className="ct-dialog__title">
        {title}
      </Heading>
      {showClose && (
        <Button
          slot="close"
          aria-label={strings.closeLabel}
          className="ct-dialog__close"
          isDisabled={isBusy}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

export interface DialogTriggerProps extends RACDialogTriggerProps {
  /** The button first, then the `Dialog` or `Popover` it opens */
  children: ReactNode;
}

/**
 * Opens a `Dialog` or `Popover` when its button is pressed.
 * Not needed when you control `Dialog` yourself with `isOpen`.
 *
 * @example
 * <DialogTrigger>
 *   <Button>Edit</Button>
 *   <Dialog title="Edit account">Form goes here</Dialog>
 * </DialogTrigger>
 */
export function DialogTrigger(props: DialogTriggerProps) {
  return <RACDialogTrigger {...props} />;
}

export interface DialogProps
  extends
    RACDialogProps,
    Pick<
      ModalOverlayProps,
      | "isOpen"
      | "defaultOpen"
      | "onOpenChange"
      | "isDismissable"
      | "isKeyboardDismissDisabled"
    >,
    RefAttributes<HTMLElement> {
  /** Heading, and the name screen readers announce */
  title: ReactNode;
  /** A picture of what it's about, edge to edge above the title, with the buttons on top of it */
  picture?: ReactNode;
  /** The content, or a function that gets `close` */
  children?: RACDialogProps["children"];
  /** Closes on a press outside. On unless you turn it off. */
  isDismissable?: boolean;
  /** `center` is a dialog. The edges make it a drawer. On a phone, `left` and `right` open from the bottom, and all of them stay clear of the keyboard. */
  placement?: "center" | "left" | "right" | "top" | "bottom";
  /** Fills the screen on a phone, for something to stay on, such as a player. Its content can grow to fill it. A swipe down still closes it. */
  isFullScreen?: boolean;
  /** Leaves the title to screen readers and takes the X away, for a picture or a pass. Put a button that closes it in the content. */
  isTitleHidden?: boolean;
  /** Shows a Back button before the title, for a drawer whose content changes in steps */
  onBack?: () => void;
  /** The buttons at the end, or a function that gets `close`: the quiet one first, the main one last. For a form use `FormDialog`, which has them. */
  actions?: ReactNode | ((values: { close: () => void }) => ReactNode);
  /** Colour stripe along the top. */
  showStripe?: boolean;
}

/**
 * A task or detail that needs the whole attention, over the page. Set `placement`
 * to an edge for a drawer. To confirm one action, use `AlertDialog`; for something
 * small beside its button, use `Popover`. It has its own close button, and Escape or a
 * press outside closes it too, and so does dragging a bottom drawer down on a phone. To fill
 * something in and save it, use `FormDialog`. When a row opens it, keep `isOpen` apart
 * from the row that was picked, so the content doesn't vanish while it closes.
 *
 * @example
 * <DialogTrigger>
 *   <Button variant="outline">Filters</Button>
 *   <Dialog title="Filters" placement="right">
 *     {({ close }) => <Button onPress={close}>Done</Button>}
 *   </Dialog>
 * </DialogTrigger>
 *
 * @example
 * <Dialog
 *   title="Import finished"
 *   isOpen={false}
 *   onOpenChange={(isOpen) => console.log(isOpen)}
 *   actions={({ close }) => <Button onPress={close}>Done</Button>}
 * >
 *   240 rows were added.
 * </Dialog>
 *
 * @example
 * <Dialog
 *   title="Pull-Up"
 *   placement="bottom"
 *   isFullScreen
 *   picture={<img src="/pull-up.gif" alt="" width="100%" />}
 * >
 *   5 sets of 8
 * </Dialog>
 */
export function Dialog({
  title,
  picture,
  placement = "center",
  isFullScreen = false,
  isTitleHidden = false,
  showStripe = false,
  actions,
  onBack,
  isOpen,
  defaultOpen,
  onOpenChange,
  isDismissable = true,
  isKeyboardDismissDisabled,
  className,
  children,
  ...props
}: DialogProps) {
  const scopeAttrs = useScopeAttrs();
  const isBusy = useContext(BusyContext);
  const typed = useContext(TypedContext);
  const canDismiss = isDismissable && !isBusy;
  const ownOpenChange = useOpenChange({ isOpen, defaultOpen, onOpenChange });
  const showClose = props.role !== "alertdialog" && !isTitleHidden;

  return (
    <ModalOverlay
      {...scopeAttrs}
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={ownOpenChange}
      isDismissable={canDismiss}
      shouldCloseOnInteractOutside={() => !typed?.current}
      isKeyboardDismissDisabled={isBusy || isKeyboardDismissDisabled}
      className="ct-dialog-overlay"
      data-placement={placement}
    >
      <Modal
        className="ct-dialog-panel"
        data-placement={placement}
        data-full-screen={isFullScreen || undefined}
      >
        <InDialogContext value>
          <ShellSlots value={NO_SLOTS}>
            <BusyContext value={false}>
              <TypedContext value={null}>
                <ButtonLookContext value={{}}>
                  <RACDialog {...props} className={cx("ct-dialog", className)}>
                    {composeRenderProps(children, (content, values) => (
                      <>
                        {showStripe && (
                          <div className="ct-stripe" data-stripe aria-hidden="true" />
                        )}
                        <DialogHeader
                          title={title}
                          picture={picture}
                          onBack={onBack}
                          showClose={showClose}
                          isTitleHidden={isTitleHidden}
                          isBusy={isBusy}
                          isDraggable={
                            canDismiss && placement !== "center" && placement !== "top"
                          }
                          close={values.close}
                          canDrop={() => !typed?.current}
                        />
                        <div className="ct-dialog__body">
                          {content}
                          {actions && (
                            <div className="ct-dialog__actions">
                              {typeof actions === "function" ? actions(values) : actions}
                            </div>
                          )}
                        </div>
                      </>
                    ))}
                  </RACDialog>
                </ButtonLookContext>
              </TypedContext>
            </BusyContext>
          </ShellSlots>
        </InDialogContext>
      </Modal>
    </ModalOverlay>
  );
}
