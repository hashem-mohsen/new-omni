// =============================================================
// Automation Performance
//   [ chart: successful (area) + failed (dashed) per day ] | summary
// Chart head: "Workflow executions" + legend. Summary column has a divider.
// One point per day (the API's last 7 days – GAP-DB04). "View workflows" →
// /automation/flows.
// =============================================================
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import Panel, { PanelLink } from "@/shared/components/Panel/Panel";
import TrendChart from "@/shared/components/charts/TrendChart";
import { useFormat } from "@/shared/hooks/useFormat";

// "2026-12-02" → that day (local midnight, so the weekday is right)
const dayDate = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};

function AutomationPerformance({ data }) {
  const { t } = useTranslation();
  const format = useFormat();
  const navigate = useNavigate();
  const { summary, daily } = data;

  const weekday = new Intl.DateTimeFormat(format.locale, { weekday: "short" });
  const fullDay = new Intl.DateTimeFormat(format.locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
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
      action={
        <PanelLink onClick={() => navigate("/automation/flows")}>
          {t("dashboard.automation.viewWorkflows")}
        </PanelLink>
      }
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
            xLabel={(row) => weekday.format(dayDate(row.date))}
            tooltipLabel={(row) => fullDay.format(dayDate(row.date))}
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
