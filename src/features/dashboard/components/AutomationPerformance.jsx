// =============================================================
// Automation Performance
//   [ chart: successful (area) + failed (dashed) per day ] | summary
// Chart head: "Workflow executions" + legend. Summary column has a divider.
// =============================================================
import { useTranslation } from "react-i18next";
import Panel, { PanelLink } from "@/shared/components/Panel/Panel";
import TrendChart from "@/shared/components/charts/TrendChart";
import { useFormat } from "@/shared/hooks/useFormat";

// Monday 2024-01-01 → date for day index 0..6 (0.5 = Monday 12:00)
const weekdayDate = (day) => new Date(2024, 0, 1, day * 24);

function AutomationPerformance({ data }) {
  const { t } = useTranslation();
  const format = useFormat();
  const { summary, daily } = data;

  const weekday = new Intl.DateTimeFormat(format.locale, { weekday: "short" });
  const dayTime = new Intl.DateTimeFormat(format.locale, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  const series = [
    {
      key: "successful",
      label: t("dashboard.automation.successful"),
      variant: "area",
    },
    {
      key: "failed",
      label: t("dashboard.automation.failed"),
      variant: "dashed",
      tone: "negative",
    },
  ];

  return (
    <Panel
      className="omni-automation"
      title={t("dashboard.automation.title")}
      action={<PanelLink>{t("dashboard.automation.viewWorkflows")}</PanelLink>}
    >
      <div className="omni-automation__body">
        <div className="omni-automation__chart">
          {/* "Workflow executions" + legend, lined up with the plot area */}
          <div className="omni-automation__chart-head">
            <span className="omni-automation__chart-title">
              {t("dashboard.automation.chartTitle")}
            </span>
            <ul className="omni-automation__legend">
              {series.map((s) => (
                <li key={s.key}>
                  <span
                    className={`omni-trend__swatch omni-trend__swatch--${s.tone ?? "primary"}`}
                  />
                  {s.label}
                </li>
              ))}
            </ul>
          </div>

          <TrendChart
            data={daily}
            series={series}
            // Samples every 12h → label only the whole days
            xLabel={(row) =>
              Number.isInteger(row.day) ? weekday.format(weekdayDate(row.day)) : null
            }
            tooltipLabel={(row) => dayTime.format(weekdayDate(row.day))}
            formatValue={format.number}
            formatTick={format.compact}
            height={300}
            label={t("dashboard.automation.chartLabel")}
          />
        </div>

        <dl className="omni-automation__stats">
          <div className="omni-automation__pair">
            <div className="omni-stat">
              <dt>{t("dashboard.automation.activeWorkflows")}</dt>
              <dd>{format.number(summary.activeWorkflows)}</dd>
            </div>
            <div className="omni-stat">
              <dt>{t("dashboard.automation.successful")}</dt>
              <dd>{format.number(summary.successful)}</dd>
            </div>
          </div>

          <div className="omni-stat omni-stat--negative">
            <dt>{t("dashboard.automation.failed")}</dt>
            <dd>{format.number(summary.failed)}</dd>
          </div>

          <div className="omni-stat">
            <dt>{t("dashboard.automation.successRate")}</dt>
            <dd>{format.percent(summary.successRate)}</dd>
            <div
              className="omni-progress omni-progress--positive"
              role="progressbar"
              aria-label={t("dashboard.automation.successRate")}
              aria-valuenow={summary.successRate}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${summary.successRate}%` }} />
            </div>
          </div>
        </dl>
      </div>
    </Panel>
  );
}

export default AutomationPerformance;
