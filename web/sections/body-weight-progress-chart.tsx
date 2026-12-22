import * as bg from "@bgord/ui";
import * as BodyWeightChartForm from "../../app/services/body-weight-chart-form";
import { BodyWeightChartGranularityOptions } from "../../modules/measurements/value-objects/body-weight-chart-granularity-options";
import * as ui from "../components";
import { X } from "../icons";
import { bodyWeightRoute } from "../router";
import { LineChartMath } from "../services/line-chart";
import { BodyWeightDecimals, WeightFormat } from "../services/weight-format";

export function BodyWeightProgressChart() {
  const t = bg.useTranslations();
  const language = bg.useLanguage();
  const format = bg.useDateFormat();
  const { chart } = bodyWeightRoute.useLoaderData();
  const navigate = bodyWeightRoute.useNavigate();
  const search = bodyWeightRoute.useSearch();

  if (chart.length < LineChartMath.MINIMAL_POINTS) return null;

  const layout = LineChartMath.layout(
    chart.map((point) => WeightFormat.kilograms(point.weight, BodyWeightDecimals)),
    (weight) => t("measurements.body_weight.value", { weight: weight.toLocaleString(language) }),
  );

  const reference = layout.points[chart.findIndex((point) => point.reference)];

  const readouts = chart.map((point) => {
    const weight = WeightFormat.kilograms(point.weight, BodyWeightDecimals).toLocaleString(language);

    return point.count === 1
      ? { date: format.full(point.from), value: t("measurements.body_weight.value", { weight }) }
      : {
          date: format.range(point.from, point.to),
          value: t("measurements.body_weight.progress.week", { weight, count: point.count }),
        };
  });

  const pristine = BodyWeightChartForm.Form.isDefault(search);

  return (
    <div data-stack="y" {...ui.Gap.related}>
      <h2>{t("measurements.body_weight.progress")}</h2>

      <div data-stack="x" {...ui.Gap.cluster}>
        <ui.Select
          aria-label={t("measurements.body_weight.progress.granularity.label")}
          id={BodyWeightChartForm.Form.chart.field.name}
          name={BodyWeightChartForm.Form.chart.field.name}
          onChange={(event) => {
            const granularity = event.currentTarget.value as BodyWeightChartGranularityOptions;

            void navigate({
              resetScroll: false,
              search: {
                month: search.month,
                chart: granularity === BodyWeightChartGranularityOptions.weekly ? undefined : granularity,
              },
              to: "/measurements/body-weight",
            });
          }}
          value={search.chart ?? BodyWeightChartGranularityOptions.weekly}
          {...bg.Autocomplete.off}
        >
          <option value={BodyWeightChartGranularityOptions.weekly}>
            {t("measurements.body_weight.progress.granularity.weekly")}
          </option>

          <option value={BodyWeightChartGranularityOptions.daily}>
            {t("measurements.body_weight.progress.granularity.daily")}
          </option>
        </ui.Select>

        <ui.IconButton
          aria-label={t("app.clear")}
          data-disp={pristine ? "none" : "flex"}
          data-md-disp="flex"
          disabled={pristine}
          onClick={() =>
            void navigate({
              resetScroll: false,
              search: { month: search.month },
              to: "/measurements/body-weight",
            })
          }
          title={t("app.clear")}
        >
          <X data-size="sm" />
        </ui.IconButton>
      </div>

      <ui.LineChartScrubber
        end={format.full(chart.at(-1)!.to)}
        key={search.chart}
        label={t("measurements.body_weight.progress")}
        layout={layout}
        readouts={readouts}
        start={format.full(chart[0]!.from)}
      >
        {reference && (
          <g data-color="brand-300" stroke="currentColor" strokeDasharray="4 4">
            <title>{t("measurements.body_weight.stats.since_reference")}</title>

            <line x1={layout.plot.left} x2={layout.plot.right} y1={reference.y} y2={reference.y} />
            <line x1={reference.x} x2={reference.x} y1={layout.plot.top} y2={layout.plot.bottom} />
          </g>
        )}

        <ui.LineChartArea layout={layout} />
      </ui.LineChartScrubber>
    </div>
  );
}
