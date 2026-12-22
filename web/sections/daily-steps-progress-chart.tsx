import * as bg from "@bgord/ui";
import * as DailyStepsChartForm from "../../app/services/daily-steps-chart-form";
import { DailyStepsChartGranularityOptions } from "../../modules/measurements/value-objects/daily-steps-chart-granularity-options";
import * as ui from "../components";
import { X } from "../icons";
import { dailyStepsRoute } from "../router";
import { LineChartMath } from "../services/line-chart";

const STEPS_IN_THOUSAND = 1000;

export function DailyStepsProgressChart() {
  const t = bg.useTranslations();
  const language = bg.useLanguage();
  const format = bg.useDateFormat();
  const { chart, goal } = dailyStepsRoute.useLoaderData();
  const navigate = dailyStepsRoute.useNavigate();
  const search = dailyStepsRoute.useSearch();

  if (chart.length < LineChartMath.MINIMAL_POINTS) return null;

  const steps = (value: number) =>
    t("measurements.daily_steps.value", { steps: value.toLocaleString(language), count: value });

  const layout = LineChartMath.layout(
    chart.map((point) => point.steps / STEPS_IN_THOUSAND),
    (thousands) => (thousands * STEPS_IN_THOUSAND).toLocaleString(language),
    goal === null ? [] : [goal / STEPS_IN_THOUSAND],
  );

  const readouts = chart.map((point) =>
    point.count === 1
      ? { date: format.full(point.from), value: steps(point.steps) }
      : {
          date: format.range(point.from, point.to),
          value: t("measurements.daily_steps.progress.week", {
            steps: steps(point.steps),
            count: point.count,
          }),
        },
  );

  const pristine = DailyStepsChartForm.Form.isDefault(search);

  return (
    <div data-stack="y" {...ui.Gap.related}>
      <h2>{t("measurements.daily_steps.progress")}</h2>

      <div data-stack="x" {...ui.Gap.cluster}>
        <ui.Select
          aria-label={t("measurements.daily_steps.progress.granularity.label")}
          id={DailyStepsChartForm.Form.chart.field.name}
          name={DailyStepsChartForm.Form.chart.field.name}
          onChange={(event) => {
            const granularity = event.currentTarget.value as DailyStepsChartGranularityOptions;

            void navigate({
              resetScroll: false,
              search: {
                month: search.month,
                chart: granularity === DailyStepsChartGranularityOptions.weekly ? undefined : granularity,
              },
              to: "/measurements/daily-steps",
            });
          }}
          value={search.chart ?? DailyStepsChartGranularityOptions.weekly}
          {...bg.Autocomplete.off}
        >
          <option value={DailyStepsChartGranularityOptions.weekly}>
            {t("measurements.daily_steps.progress.granularity.weekly")}
          </option>

          <option value={DailyStepsChartGranularityOptions.daily}>
            {t("measurements.daily_steps.progress.granularity.daily")}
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
              to: "/measurements/daily-steps",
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
        label={t("measurements.daily_steps.progress")}
        layout={layout}
        readouts={readouts}
        start={format.full(chart[0]!.from)}
      >
        {goal !== null && (
          <g data-color="brand-300" stroke="currentColor" strokeDasharray="4 4">
            <title>{t("measurements.daily_steps.progress.goal", { steps: steps(goal) })}</title>

            <line
              x1={layout.plot.left}
              x2={layout.plot.right}
              y1={layout.toY(goal / STEPS_IN_THOUSAND)}
              y2={layout.toY(goal / STEPS_IN_THOUSAND)}
            />
          </g>
        )}

        <ui.LineChartArea layout={layout} />
      </ui.LineChartScrubber>
    </div>
  );
}
