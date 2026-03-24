"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const mockDashboard = {
  clientName: "Your Financial Services",
  asOf: "2026-03-23T14:18:00-05:00",
  integrityScore: {
    value: 82,
    status: "Stable",
    trendLabel: "+4 vs last week",
    breakdown: [
      { label: "Configuration hygiene", value: 88 },
      { label: "Policy compliance", value: 79 },
      { label: "Security posture", value: 84 },
      { label: "Change control", value: 76 },
    ],
  },
  securitySummary: [
    {
      id: "critical_alerts",
      label: "Critical alerts",
      value: 1,
      helper: "1 new in last 24 hours",
    },
    {
      id: "assets_in_scope",
      label: "Assets in scope",
      value: 248,
      helper: "12 added this month",
    },
    {
      id: "controls_passing",
      label: "Controls passing",
      value: "91%",
      helper: "Up 3 points week over week",
    },
    {
      id: "open_exceptions",
      label: "Open exceptions",
      value: 6,
      helper: "2 expire within 7 days",
    },
  ],
  findings: [
    {
      id: "F-1024",
      title: "Unapproved admin role assignment",
      severity: "High",
      status: "Open",
      owner: "IAM Team",
      detectedAt: "2026-03-21T09:15:00-05:00",
      summary:
        "A privileged role assignment was detected outside the approved workflow.",
    },
    {
      id: "F-1020",
      title: "Endpoint encryption drift",
      severity: "Medium",
      status: "In Progress",
      owner: "Workplace Engineering",
      detectedAt: "2026-03-18T11:10:00-05:00",
      summary:
        "Twelve managed devices are no longer reporting the required encryption state.",
    },
    {
      id: "F-1012",
      title: "Change ticket closure mismatch",
      severity: "Low",
      status: "Open",
      owner: "Service Operations",
      detectedAt: "2026-03-15T16:00:00-05:00",
      summary:
        "Completed infrastructure change did not include final evidence attachment in the closure step.",
    },
  ],
  recommendedActions: [
    {
      id: "A-1",
      title: "Review privileged access exception",
      priority: "High",
      owner: "Security Manager",
      eta: "Today",
      detail:
        "Validate legitimacy, revoke if unauthorized, and attach approval evidence.",
    },
    {
      id: "A-2",
      title: "Remediate encryption drift",
      priority: "Medium",
      owner: "Endpoint Admin",
      eta: "2 business days",
      detail:
        "Trigger policy sync and confirm reporting returns to baseline.",
    },
    {
      id: "A-3",
      title: "Backfill closure evidence",
      priority: "Low",
      owner: "Change Coordinator",
      eta: "This week",
      detail:
        "Add closure proof for completed tickets and run a post-implementation compliance check.",
    },
  ],
};

function cloneDashboardData() {
  return JSON.parse(JSON.stringify(mockDashboard));
}

function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function maybeFail(sectionName) {
  const failSection = process.env.NEXT_PUBLIC_PORTAL_FAIL_SECTION;
  if (failSection && failSection === sectionName) {
    throw new Error(`Failed to load ${sectionName.replace("_", " ")}.`);
  }
}

async function loadSection(sectionName, selector) {
  await delay();
  maybeFail(sectionName);
  const dashboard = cloneDashboardData();
  return selector(dashboard);
}

async function fetchPortalHeader() {
  return loadSection("portal_header", (dashboard) => ({
    clientName: dashboard.clientName,
    asOf: dashboard.asOf,
  }));
}

async function fetchIntegrityScore() {
  return loadSection("integrity_score", (dashboard) => dashboard.integrityScore);
}

async function fetchSecuritySummary() {
  return loadSection("security_summary", (dashboard) => dashboard.securitySummary);
}

async function fetchFindings() {
  return loadSection("findings", (dashboard) => dashboard.findings);
}

async function fetchRecommendedActions() {
  return loadSection(
    "recommended_actions",
    (dashboard) => dashboard.recommendedActions
  );
}

function fmtDateTime(iso) {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function normalizeFindingStatus(status) {
  const value = (status || "").toString().trim();
  if (!value) return "Open";
  return value[0].toUpperCase() + value.slice(1);
}

function severityBadgeClass(severity) {
  const value = (severity || "").toString().toLowerCase();
  if (value === "high") return "bg-red-100 text-red-700";
  if (value === "medium") return "bg-amber-100 text-amber-700";
  if (value === "low") return "bg-blue-100 text-blue-700";
  return "bg-slate-100 text-slate-700";
}

function priorityBadgeClass(priority) {
  const value = (priority || "").toString().toLowerCase();
  if (value === "high") return "bg-red-100 text-red-700";
  if (value === "medium") return "bg-amber-100 text-amber-700";
  if (value === "low") return "bg-blue-100 text-blue-700";
  return "bg-slate-100 text-slate-700";
}

function integrityScoreTone(value) {
  const score = Number(value) || 0;
  if (score >= 85) return "text-emerald-600";
  if (score >= 70) return "text-amber-600";
  return "text-red-600";
}

function getErrorMessage(result, fallback) {
  if (result.status !== "rejected") return "";
  return result.reason?.message || fallback;
}

function SectionState({
  loading,
  error,
  isEmpty,
  loadingMessage = "Loading...",
  emptyMessage = "No data available.",
  children,
}) {
  if (loading) return <p className="text-sm text-slate-600">{loadingMessage}</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (isEmpty) return <p className="text-sm text-slate-500">{emptyMessage}</p>;
  return children;
}

function PortalHeader({ clientName, asOf, onRefresh, refreshing, error }) {
  return (
    <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-black">
      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Operational Integrity Portal
            </h1>
            <p className="mt-2 text-sm text-blue-100">
              {clientName || "Client account"} posture across compliance, drift,
              and security controls.
            </p>
            <p className="mt-2 text-xs text-slate-300">
              Last refreshed: {fmtDateTime(asOf) || "Unavailable"}
            </p>
            {error ? <p className="mt-1 text-xs text-red-300">{error}</p> : null}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="rounded-lg border border-blue-200/40 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {refreshing ? "Refreshing..." : "Refresh data"}
          </button>
        </div>
      </div>
    </section>
  );
}

function IntegrityScoreCard({ score, loading, error }) {
  const isEmpty = !score;
  const scoreValue = Number(score?.value ?? 0);
  const scoreStatus = score?.status || "Unavailable";
  const scoreTrendLabel = score?.trendLabel || "";
  const scoreBreakdown = Array.isArray(score?.breakdown) ? score.breakdown : [];

  return (
    <div className="rounded-2xl bg-white shadow-xl border p-6">
      <h2 className="text-lg font-semibold text-slate-900">Integrity Score</h2>
      <p className="mt-2 text-sm text-slate-600">
        Composite posture across configuration, policy, security, and change governance.
      </p>

      <div className="mt-4">
        <SectionState
          loading={loading}
          error={error}
          isEmpty={isEmpty}
          loadingMessage="Loading integrity score..."
          emptyMessage="Integrity data is not available for this client."
        >
          <>
            <div className="rounded-xl border bg-slate-50 p-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className={`text-4xl font-bold ${integrityScoreTone(scoreValue)}`}>
                    {scoreValue}
                  </p>
                  <p className="text-xs text-slate-500">out of 100</p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-medium text-slate-900">{scoreStatus}</p>
                  <p className="text-xs text-slate-500">{scoreTrendLabel}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {scoreBreakdown.map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                    <span>{item.label}</span>
                    <span className="font-medium text-slate-800">{item.value}</span>
                  </div>
                  <div className="h-2 rounded bg-slate-200">
                    <div
                      className="h-2 rounded bg-blue-600"
                      style={{ width: `${Math.max(0, Math.min(100, item.value || 0))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        </SectionState>
      </div>
    </div>
  );
}

function SecuritySummaryGrid({ items, loading, error }) {
  const safeItems = Array.isArray(items) ? items : [];
  const isEmpty = safeItems.length === 0;

  return (
    <div className="rounded-2xl bg-white shadow-xl border p-6">
      <h2 className="text-lg font-semibold text-slate-900">Security Summary</h2>
      <p className="mt-2 text-sm text-slate-600">
        High-level indicators for current operational security posture.
      </p>

      <div className="mt-4">
        <SectionState
          loading={loading}
          error={error}
          isEmpty={isEmpty}
          loadingMessage="Loading security summary..."
          emptyMessage="No security summary metrics available."
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {safeItems.map((item) => (
              <div key={item.id} className="rounded-xl border bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-wide text-slate-500">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{item.value}</p>
                <p className="mt-1 text-xs text-slate-500">{item.helper}</p>
              </div>
            ))}
          </div>
        </SectionState>
      </div>
    </div>
  );
}

function FindingsPanel({ findings, loading, error, onViewDetails, onAcknowledge }) {
  const [severityFilter, setSeverityFilter] = useState("All");

  const visibleFindings = useMemo(() => {
    if (!Array.isArray(findings)) return [];
    if (severityFilter === "All") return findings;
    return findings.filter((finding) => finding.severity === severityFilter);
  }, [findings, severityFilter]);

  return (
    <div className="rounded-2xl bg-white shadow-xl border p-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-lg font-semibold text-slate-900">
          Recent Findings and Drift
        </h2>

        <select
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          disabled={loading}
        >
          <option value="All">All severities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <p className="mt-2 text-sm text-slate-600">
        Recent operational and compliance items prioritized for investigation.
      </p>

      <div className="mt-4">
        <SectionState
          loading={loading}
          error={error}
          isEmpty={visibleFindings.length === 0}
          loadingMessage="Loading findings..."
          emptyMessage="No active findings for this filter."
        >
          <ul className="space-y-3">
            {visibleFindings.map((finding) => (
              <li key={finding.id} className="rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-slate-900">{finding.title}</p>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${severityBadgeClass(
                          finding.severity
                        )}`}
                      >
                        {finding.severity}
                      </span>
                      <span className="text-xs px-3 py-1 rounded-full font-medium bg-slate-100 text-slate-700">
                        {normalizeFindingStatus(finding.status)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">{finding.summary}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {finding.id} | Owner: {finding.owner} | Detected: {fmtDateTime(finding.detectedAt) || "-"}
                    </p>
                  </div>

                  <div className="shrink-0 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetails?.(finding)}
                      className="rounded-lg border px-3 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50"
                    >
                      View details
                    </button>
                    <button
                      type="button"
                      onClick={() => onAcknowledge?.(finding.id)}
                      className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700"
                    >
                      Acknowledge
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </SectionState>
      </div>
    </div>
  );
}

function RecommendedActionsPanel({ actions, loading, error, onOpenActionPlan }) {
  const safeActions = Array.isArray(actions) ? actions : [];
  const isEmpty = safeActions.length === 0;

  return (
    <div className="rounded-2xl bg-white shadow-xl border p-6">
      <h2 className="text-lg font-semibold text-slate-900">Recommended Actions</h2>
      <p className="mt-2 text-sm text-slate-600">
        Suggested actions based on current integrity and security posture.
      </p>

      <div className="mt-4">
        <SectionState
          loading={loading}
          error={error}
          isEmpty={isEmpty}
          loadingMessage="Loading recommended actions..."
          emptyMessage="No recommended actions right now."
        >
          <div className="space-y-3">
            {safeActions.map((action) => (
              <div key={action.id} className="rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-slate-900">{action.title}</p>
                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium ${priorityBadgeClass(
                          action.priority
                        )}`}
                      >
                        {action.priority}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">{action.detail}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Owner: {action.owner} | ETA: {action.eta}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenActionPlan?.(action)}
                    className="shrink-0 rounded-lg border px-3 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50"
                  >
                    Open plan
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionState>
      </div>
    </div>
  );
}

export default function ServiceNowEvalPage() {
  const requestIdRef = useRef(0);

  const [headerState, setHeaderState] = useState({
    loading: true,
    error: "",
    data: { clientName: "", asOf: "" },
  });

  const [integrityState, setIntegrityState] = useState({
    loading: true,
    error: "",
    data: null,
  });

  const [securityState, setSecurityState] = useState({
    loading: true,
    error: "",
    data: [],
  });

  const [findingsState, setFindingsState] = useState({
    loading: true,
    error: "",
    data: [],
  });

  const [actionsState, setActionsState] = useState({
    loading: true,
    error: "",
    data: [],
  });

  const [activityMessage, setActivityMessage] = useState("");

  const loadDashboard = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    setHeaderState((prev) => ({ ...prev, loading: true, error: "" }));
    setIntegrityState((prev) => ({ ...prev, loading: true, error: "" }));
    setSecurityState((prev) => ({ ...prev, loading: true, error: "" }));
    setFindingsState((prev) => ({ ...prev, loading: true, error: "" }));
    setActionsState((prev) => ({ ...prev, loading: true, error: "" }));

    const [headerResult, integrityResult, summaryResult, findingsResult, actionsResult] =
      await Promise.allSettled([
        fetchPortalHeader(),
        fetchIntegrityScore(),
        fetchSecuritySummary(),
        fetchFindings(),
        fetchRecommendedActions(),
      ]);

    if (requestId !== requestIdRef.current) return;

    setHeaderState((prev) => ({
      loading: false,
      error: getErrorMessage(headerResult, "Could not load client header."),
      data: headerResult.status === "fulfilled" ? headerResult.value : prev.data,
    }));

    setIntegrityState((prev) => ({
      loading: false,
      error: getErrorMessage(integrityResult, "Could not load integrity score."),
      data: integrityResult.status === "fulfilled" ? integrityResult.value : prev.data,
    }));

    setSecurityState((prev) => ({
      loading: false,
      error: getErrorMessage(summaryResult, "Could not load security summary."),
      data: summaryResult.status === "fulfilled" ? summaryResult.value : prev.data,
    }));

    setFindingsState((prev) => ({
      loading: false,
      error: getErrorMessage(findingsResult, "Could not load findings."),
      data: findingsResult.status === "fulfilled" ? findingsResult.value : prev.data,
    }));

    setActionsState((prev) => ({
      loading: false,
      error: getErrorMessage(actionsResult, "Could not load recommended actions."),
      data: actionsResult.status === "fulfilled" ? actionsResult.value : prev.data,
    }));
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function handleViewDetails(finding) {
    setActivityMessage(
      `Opened finding ${finding.id}: ${finding.title}. (Prototype action)`
    );
  }

  function handleAcknowledge(findingId) {
    setFindingsState((prev) => ({
      ...prev,
      data: prev.data.map((finding) =>
        finding.id === findingId ? { ...finding, status: "Reviewed" } : finding
      ),
    }));

    setActivityMessage(`Acknowledged finding ${findingId}. (Prototype action)`);
  }

  function handleOpenActionPlan(action) {
    setActivityMessage(
      `Opened remediation plan for ${action.id}: ${action.title}. (Prototype action)`
    );
  }

  const isRefreshing =
    headerState.loading ||
    integrityState.loading ||
    securityState.loading ||
    findingsState.loading ||
    actionsState.loading;

  return (
    <>
      <PortalHeader
        clientName={headerState.data.clientName}
        asOf={headerState.data.asOf}
        onRefresh={loadDashboard}
        refreshing={isRefreshing}
        error={headerState.error}
      />

      <section className="-mt-8 pb-16">
        <div className="container mx-auto px-4 space-y-6">
          {activityMessage ? (
            <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
              {activityMessage}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <IntegrityScoreCard
                score={integrityState.data}
                loading={integrityState.loading}
                error={integrityState.error}
              />
            </div>

            <div>
              <SecuritySummaryGrid
                items={securityState.data}
                loading={securityState.loading}
                error={securityState.error}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <FindingsPanel
                findings={findingsState.data}
                loading={findingsState.loading}
                error={findingsState.error}
                onViewDetails={handleViewDetails}
                onAcknowledge={handleAcknowledge}
              />
            </div>

            <div>
              <RecommendedActionsPanel
                actions={actionsState.data}
                loading={actionsState.loading}
                error={actionsState.error}
                onOpenActionPlan={handleOpenActionPlan}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
