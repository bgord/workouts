import type { ActionState } from "@bgord/bun";
import * as bg from "@bgord/ui";
import { Info } from "../icons";
import { Gap } from "./gap";

export function hintOf(action: Pick<ActionState, "hints">) {
  return action.hints[0] as bg.TranslationsKeyType | undefined;
}

export function ActionHint(props: ActionState & React.JSX.IntrinsicElements["small"] & { icon?: boolean }) {
  const { hints, available, enabled, icon = true, ...rest } = props;
  const t = bg.useTranslations();
  const hint = hintOf({ hints });

  if (!hint) return null;

  return (
    <small data-stack="x" {...Gap.cluster} {...rest}>
      {icon && <Info data-shrink="0" data-size="sm" />}
      {t(hint)}
    </small>
  );
}

export function describedByHint(action: ActionState, id: string) {
  return action.hints[0] ? { "aria-describedby": id } : {};
}
