import * as bg from "@bgord/ui";
import { createContext, useContext } from "react";
import { createPortal } from "react-dom";
import { CircleAlert, RotateCcw, X } from "../icons";
import { ButtonCancel } from "./button-cancel";
import { ButtonClose } from "./button-close";
import { Gap } from "./gap";
import { IconButton } from "./icon-button";

const DialogContext = createContext<{ header: string; swipe: bg.UseSwipeDismissReturnType } | undefined>(
  undefined,
);

export function Dialog(props: bg.DialogPropsType) {
  const hydrated = bg.useHydrated();
  const parent = useContext(DialogContext);
  const { width } = bg.useWindowDimensions();
  const header = `${props.props.target.id}-header`;

  const swipe = bg.useSwipeDismiss({
    enabled: width !== undefined && width <= 768 && !props.locked,
    onDismiss: props.disable,
  });

  if (!hydrated) return null;

  const dialog = (
    // eslint-disable-next-line react/jsx-no-constructed-context-values
    <DialogContext.Provider value={{ header, swipe }}>
      <bg.Dialog
        aria-labelledby={header}
        data-bc="alpha-soft"
        data-br="xl"
        data-bs="solid"
        data-bw="hairline"
        data-dialog
        data-md-bottom="0"
        data-md-bwb="none"
        data-md-mb="0"
        data-md-pt="0"
        data-md-px="4"
        data-md-top="auto"
        data-mt="8"
        data-overflow="auto"
        data-top="0"
        data-wrap="nowrap"
        onCancel={(event) => {
          event.preventDefault();
          if (!props.locked) props.disable();
        }}
        {...Gap.stack}
        {...props}
      >
        <div aria-hidden data-disp="none" data-md-disp="block" data-pt="2" data-shrink="0" {...swipe}>
          <div data-bg="neutral-700" data-br="pill" data-mx="auto" style={{ width: 36, height: 4 }} />
        </div>
        {props.children}
      </bg.Dialog>
    </DialogContext.Provider>
  );

  return parent ? dialog : createPortal(dialog, document.body);
}

export function DialogHeader(props: React.JSX.IntrinsicElements["strong"]) {
  const dialog = useContext(DialogContext);

  return (
    <strong
      data-color="neutral-0"
      data-fs="base"
      data-fw="semibold"
      data-shrink="0"
      data-transform="truncate"
      id={dialog?.header}
      {...dialog?.swipe}
      {...props}
    />
  );
}

export function DialogStickyHeader(props: { children: React.ReactNode; onDismiss: () => void }) {
  const t = bg.useTranslations();

  return (
    <div
      data-bcb="alpha-subtle"
      data-bg="neutral-900"
      data-bsb="solid"
      data-bwb="hairline"
      data-cross="center"
      data-main="between"
      data-position="sticky"
      data-px="5"
      data-py="3"
      data-shrink="0"
      data-stack="x"
      data-z="1"
      style={{
        top: "calc(-1 * var(--spacing-5))",
        margin: "calc(-1 * var(--spacing-5)) calc(-1 * var(--spacing-5)) 0",
      }}
      {...Gap.cluster}
    >
      <DialogHeader>{props.children}</DialogHeader>

      <IconButton aria-label={t("app.close")} onClick={props.onDismiss} title={t("app.close")}>
        <X data-size="sm" />
      </IconButton>
    </div>
  );
}

export function DialogBody(props: React.JSX.IntrinsicElements["div"]) {
  return <div data-stack="y" {...Gap.related} {...props} />;
}

export function DialogInfo(props: React.JSX.IntrinsicElements["p"]) {
  return <p data-color="neutral-300" data-lh="loose" {...props} />;
}

export function DialogStatus(
  props: React.JSX.IntrinsicElements["div"] & { variant: "irreversible" | "restorable" },
) {
  const t = bg.useTranslations();
  const { variant, ...rest } = props;

  return (
    <div
      data-color={variant === "irreversible" ? "danger-400" : "positive-400"}
      data-stack="x"
      {...Gap.cluster}
      {...rest}
    >
      {variant === "irreversible" && <CircleAlert data-shrink="0" data-size="sm" />}
      {variant === "restorable" && <RotateCcw data-shrink="0" data-size="sm" />}
      {t(`app.dialog.${variant}`)}
    </div>
  );
}

export function DialogError(props: React.JSX.IntrinsicElements["output"]) {
  const { children, ...rest } = props;

  return (
    <output aria-live="assertive" data-color="danger-400" data-stack="x" {...Gap.cluster} {...rest}>
      <CircleAlert data-shrink="0" data-size="md" />
      <span>{children}</span>
    </output>
  );
}

export function DialogFooter(
  props: React.JSX.IntrinsicElements["div"] & {
    disabled?: boolean;
    onCancel: () => void;
    start?: React.ReactNode;
  },
) {
  const { disabled, onCancel, start, children, ...rest } = props;

  return (
    <div data-stack="x" data-wrap="wrap" {...Gap.cluster} {...rest}>
      {start}

      <div data-main="end" data-ml="auto" data-stack="x" {...Gap.cluster}>
        <ButtonCancel disabled={disabled} onClick={onCancel} />
        {children}
      </div>
    </div>
  );
}

export function DialogDismiss(props: React.JSX.IntrinsicElements["button"]) {
  return (
    <div data-main="end" data-stack="x">
      <ButtonClose {...props} />
    </div>
  );
}
