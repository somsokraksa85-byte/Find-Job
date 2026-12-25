import React, { useState } from "react";
import { ChartColumn, Table2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Button } from "@/components/ui/button";
import Panel from "./Panel";
import Segments from "@/components/common/Segments";

const shortDate = (date) => {
  const [, month, day] = date.split("-");
  return `${Number(day)}/${Number(month)}`;
};

/** New items on each day, as a chart or a table. metrics: what can be counted, [{ value, label }] */
const TrendCard = ({ metrics, series, totals, days, className }) => {
  // Starts with the first one that has something to show
  const [metric, setMetric] = useState(() => (metrics.find((item) => totals[item.value].new > 0) || metrics[0]).value);
  const [asTable, setAsTable] = useState(false);
  const { label } = metrics.find((item) => item.value === metric);

  return (
    <Panel
      className={className}
      title={`${label}ថ្មីក្នុងមួយថ្ងៃ`}
      note={`${days} ថ្ងៃចុងក្រោយ សរុប ${totals[metric].new}`}
      action={
        <div className="flex items-center gap-2 max-w-full">
          <Segments label="ជ្រើសទិន្នន័យ" options={metrics} value={metric} onChange={setMetric} />
          <Button
            variant="outline"
            size="icon-lg"
            aria-label={asTable ? "មើលជាក្រាហ្វិក" : "មើលជាតារាង"}
            title={asTable ? "មើលជាក្រាហ្វិក" : "មើលជាតារាង"}
            onClick={() => setAsTable(!asTable)}
          >
            {asTable ? <ChartColumn /> : <Table2 />}
          </Button>
        </div>
      }
    >
      {asTable ? (
        <div className="h-64 overflow-y-auto rounded-xl border border-slate-100" tabIndex={0}>
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">ថ្ងៃ</th>
                <th className="px-4 py-2 font-medium text-right">{label}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...series].reverse().map((day) => (
                <tr key={day.date}>
                  <td className="px-4 py-2 text-slate-600">{shortDate(day.date)}</td>
                  <td className="px-4 py-2 text-right font-semibold text-slate-900 tabular-nums">{day[metric]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ChartContainer
          config={{ [metric]: { label, color: "var(--chart-1)" } }}
          className="aspect-auto h-64 w-full"
        >
          <BarChart data={series} margin={{ left: -28, right: 4, top: 4 }} barCategoryGap={2}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickFormatter={shortDate} tickLine={false} axisLine={false} interval="equidistantPreserveStart" minTickGap={20} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} domain={[0, (max) => Math.max(max, 4)]} />
            <ChartTooltip
              cursor={{ fill: "var(--muted)" }}
              content={<ChartTooltipContent indicator="line" labelFormatter={(date) => shortDate(String(date))} />}
            />
            <Bar dataKey={metric} fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
          </BarChart>
        </ChartContainer>
      )}
    </Panel>
  );
};

export default TrendCard;
