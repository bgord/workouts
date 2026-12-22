import * as bg from "@bgord/ui";
import { useState } from "react";
import type { LineChartLayout } from "../services/line-chart";
import { Gap } from "./gap";
import { LineChart } from "./line-chart";

type LineChartReadout = { date: string; value: string };

export function LineChartScrubber(props: {
  label: string;
  layout: LineChartLayout;
  start: string;
  end: string;
  readouts: Array<LineChartReadout>;
  children: React.ReactNode;
}) {
  const { label, layout, start, end, readouts, children } = props;
  const [scrubbed, setScrubbed] = useState<number | null>(null);

  const latest = layout.points.length - 1;
  const index = Math.min(scrubbed ?? latest, latest);
  const point = layout.points[index]!;
  const readout = readouts[index]!;

  const scrub = (event: React.PointerEvent<SVGSVGElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();

    setScrubbed(layout.nearest((event.clientX - left) / width));
  };

  return (
    <div data-focus-within="ring" data-position="relative" data-stack="y" {...Gap.related}>
      <div aria-hidden data-color="neutral-400" data-fs="sm" data-transform="font-variant-numeric">
        {readout.date}{" "}
        <span data-color="neutral-100" data-fw="medium" data-ml="1">
          {readout.value}
        </span>
      </div>

      <input
        aria-label={label}
        aria-valuetext={`${readout.date} ${readout.value}`}
        className="c-visually-hidden"
        max={latest}
        min={0}
        onChange={(event) => setScrubbed(event.currentTarget.valueAsNumber)}
        type="range"
        value={index}
        {...bg.Autocomplete.off}
      />

      <LineChart
        aria-label={label}
        data-scrub
        end={end}
        layout={layout}
        onPointerDown={scrub}
        onPointerMove={scrub}
        start={start}
      >
        {children}

        <g data-color="brand-300" pointerEvents="none">
          <line
            stroke="currentColor"
            x1={point.x}
            x2={point.x}
            y1={layout.plot.top}
            y2={layout.plot.bottom}
          />

          <circle cx={point.x} cy={point.y} fill="currentColor" r="5" />
        </g>
      </LineChart>
    </div>
  );
}
