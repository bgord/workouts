import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import type { BodyWeightMeasurement } from "../../modules/measurements/value-objects/body-weight-measurement";
import * as ui from "../components";
import { X } from "../icons";
import { bodyWeightRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";
import { BodyWeightDecimals, WeightFormat } from "../services/weight-format";

export function BodyWeightMeasure() {
  const { bodyWeightStats } = bodyWeightRoute.useLoaderData();

  const latest = bodyWeightStats?.latest;

  return <BodyWeightMeasureForm key={latest?.weight} latest={latest} />;
}

function BodyWeightMeasureForm(props: { latest: BodyWeightMeasurement | undefined }) {
  const t = bg.useTranslations();
  const router = useRouter();

  const today = bg.useToday();

  const measuredOn = bg.useDateField({ name: "body-weight-measured-on", defaultValue: today.toString() });
  const weight = bg.useNumberField({
    name: "body-weight",
    defaultValue: props.latest ? WeightFormat.kilograms(props.latest.weight, BodyWeightDecimals) : undefined,
  });

  bg.useShortcuts({
    [ShortcutDefinitions.LogBodyWeight.trigger]: (event) => {
      event.preventDefault();
      // eslint-disable-next-line unicorn/prefer-query-selector
      document.getElementById(weight.input.props.id)?.focus();
    },
  });

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/measurements/body-weight/measure", {
        method: "POST",
        credentials: "include",
        headers: bg.TimeZoneOffset.get(),
        body: JSON.stringify({ measuredOn: measuredOn.value, weight: WeightFormat.grams(weight.value ?? 0) }),
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === bodyWeightRoute.id, sync: true });
    },
  });

  const pristine = bg.Fields.allUnchanged([measuredOn, weight]);

  return (
    <form
      aria-busy={mutation.isLoading}
      data-stack="x"
      data-wrap="wrap"
      onSubmit={mutation.handleSubmit}
      {...ui.Gap.inline}
    >
      <label className="c-visually-hidden" {...measuredOn.label.props}>
        {t("measurements.body_weight.measure.date.label")}
      </label>

      <ui.Stepper
        aria-label={t("measurements.body_weight.measure.weight.label")}
        disabled={mutation.isLoading}
        field={weight}
        leading={
          <input
            className="c-input"
            data-bcr="alpha-medium"
            data-br="none"
            data-bs="none"
            data-bsr="solid"
            data-bwr="hairline"
            data-focus-ring-offset="inset"
            data-minw="0"
            data-shrink="0"
            data-width="auto"
            type="date"
            {...measuredOn.input.props}
            max={today.toString()}
          />
        }
        max={500}
        min={0.05}
        step={0.05}
        unit={t("measurements.body_weight.measure.weight.unit")}
        width={72}
      >
        <ui.StepperSubmit
          aria-label={t("measurements.body_weight.measure.cta")}
          disabled={bg.Fields.anyEmpty([measuredOn, weight]) || mutation.isLoading}
          title={t("measurements.body_weight.measure.cta")}
        />
      </ui.Stepper>

      <ui.IconButton
        aria-label={t("app.clear")}
        data-disp={pristine ? "none" : undefined}
        data-md-disp={pristine ? "flex" : undefined}
        disabled={pristine}
        onClick={bg.exec([measuredOn.clear, weight.clear, mutation.reset])}
        title={t("app.clear")}
      >
        <X data-size="sm" />
      </ui.IconButton>

      {mutation.isError && (
        <output aria-live="assertive" data-tone="danger" data-width="100%">
          {t("measurements.body_weight.measure.error")}
        </output>
      )}
    </form>
  );
}
