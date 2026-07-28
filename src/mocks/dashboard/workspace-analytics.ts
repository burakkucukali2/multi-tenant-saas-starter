import type {
  ChartDataPoint,
  ChartSeries,
  ComparisonItem,
  DonutSegment,
  HeatmapCell,
  TimelineEvent,
} from "@components/analytics";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthPoints(values: number[]): ChartDataPoint[] {
  return values.map((value, index) => ({
    label: MONTHS[index] ?? `M${index + 1}`,
    value,
  }));
}

export const workspaceExecutiveKpis = [
  {
    id: "active-users",
    value: 24,
    trend: 12.4,
    sparkline: monthPoints([12, 14, 13, 16, 18, 17, 19, 21, 20, 22, 23, 24]),
  },
  {
    id: "total-projects",
    value: 8,
    trend: 33.3,
    sparkline: monthPoints([3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8]),
  },
  {
    id: "api-requests",
    value: 184200,
    trend: 8.6,
    sparkline: monthPoints([92, 98, 105, 110, 118, 125, 132, 140, 152, 165, 178, 184]),
  },
  {
    id: "storage-usage",
    value: 42.8 * 1024 * 1024 * 1024,
    trend: -2.1,
    sparkline: monthPoints([38, 39, 40, 41, 43, 44, 45, 44, 43, 43, 42, 42.8]),
  },
] as const;

export const activityTrendSeries: ChartSeries[] = [
  {
    id: "sessions",
    label: "Sessions",
    colorIndex: 0,
    data: monthPoints([420, 480, 510, 540, 590, 620, 680, 710, 760, 800, 840, 890]),
  },
  {
    id: "events",
    label: "Events",
    colorIndex: 2,
    data: monthPoints([1200, 1280, 1350, 1420, 1500, 1580, 1650, 1720, 1800, 1880, 1950, 2040]),
  },
];

export const usageTrendSeries: ChartSeries[] = [
  {
    id: "api",
    label: "API",
    colorIndex: 0,
    data: monthPoints([92, 98, 105, 110, 118, 125, 132, 140, 152, 165, 178, 184]),
  },
  {
    id: "ai",
    label: "AI",
    colorIndex: 1,
    data: monthPoints([18, 22, 28, 34, 40, 48, 55, 62, 70, 78, 86, 94]),
  },
];

export const growthTrendData: ChartDataPoint[] = monthPoints([
  4, 5, 6, 7, 9, 11, 13, 15, 17, 19, 22, 24,
]);

export const topProjects = [
  { id: "alpha", name: "Platform Core", activity: 92, trend: 14 },
  { id: "beta", name: "Mobile App", activity: 78, trend: 8 },
  { id: "gamma", name: "Analytics Hub", activity: 65, trend: 22 },
  { id: "delta", name: "Billing Portal", activity: 54, trend: -3 },
];

export const topUsers = [
  { id: "u1", name: "Alex Morgan", actions: 148, trend: 11 },
  { id: "u2", name: "Sam Chen", actions: 132, trend: 6 },
  { id: "u3", name: "Jordan Lee", actions: 118, trend: 18 },
  { id: "u4", name: "Riley Park", actions: 96, trend: -2 },
];

export const featureAdoption: ComparisonItem[] = [
  { id: "collab", label: "Collaboration", current: 86, previous: 72 },
  { id: "automations", label: "Automations", current: 64, previous: 48 },
  { id: "integrations", label: "Integrations", current: 58, previous: 51 },
  { id: "ai-assist", label: "AI Assist", current: 74, previous: 41 },
];

export const aiUsageMetrics = [
  { id: "prompts", value: 12480, trend: 24 },
  { id: "tokens", value: 8_400_000, trend: 18 },
  { id: "workflows", value: 342, trend: 31 },
];

export const workspaceHealthScore = 87;

export const activityTimeline: TimelineEvent[] = [
  {
    id: "e1",
    title: "Project updated",
    description: "Platform Core milestone shipped to staging.",
    timestamp: "2h ago",
    category: "Projects",
  },
  {
    id: "e2",
    title: "Member invited",
    description: "Riley Park was invited as a workspace member.",
    timestamp: "5h ago",
    category: "Team",
  },
  {
    id: "e3",
    title: "API spike detected",
    description: "Usage peaked at 14.2k requests in the last hour.",
    timestamp: "Yesterday",
    category: "Usage",
  },
  {
    id: "e4",
    title: "Storage threshold",
    description: "Workspace reached 75% of allocated storage.",
    timestamp: "2 days ago",
    category: "Resources",
  },
  {
    id: "e5",
    title: "AI workflow completed",
    description: "Automated summary generated for weekly report.",
    timestamp: "3 days ago",
    category: "AI",
  },
];

export const storageSegments: DonutSegment[] = [
  { id: "projects", label: "Projects", value: 42, colorIndex: 0 },
  { id: "assets", label: "Assets", value: 28, colorIndex: 1 },
  { id: "backups", label: "Backups", value: 18, colorIndex: 2 },
  { id: "other", label: "Other", value: 12, colorIndex: 3 },
];

export const apiUsageBars: ChartDataPoint[] = [
  { label: "Mon", value: 24 },
  { label: "Tue", value: 31 },
  { label: "Wed", value: 28 },
  { label: "Thu", value: 36 },
  { label: "Fri", value: 42 },
  { label: "Sat", value: 18 },
  { label: "Sun", value: 14 },
];

export const processingStackedCategories: ChartDataPoint[] = [
  { label: "W1", value: 0 },
  { label: "W2", value: 0 },
  { label: "W3", value: 0 },
  { label: "W4", value: 0 },
];

export const processingStackedSeries: ChartSeries[] = [
  {
    id: "compute",
    label: "Compute",
    colorIndex: 0,
    data: [
      { label: "W1", value: 32 },
      { label: "W2", value: 38 },
      { label: "W3", value: 35 },
      { label: "W4", value: 44 },
    ],
  },
  {
    id: "queue",
    label: "Queue",
    colorIndex: 2,
    data: [
      { label: "W1", value: 18 },
      { label: "W2", value: 22 },
      { label: "W3", value: 20 },
      { label: "W4", value: 26 },
    ],
  },
];

export const requestTrendData: ChartDataPoint[] = [
  { label: "00", value: 12 },
  { label: "04", value: 8 },
  { label: "08", value: 28 },
  { label: "12", value: 44 },
  { label: "16", value: 38 },
  { label: "20", value: 22 },
];

export const activityHeatmapRows = ["Mon", "Tue", "Wed", "Thu", "Fri"];
export const activityHeatmapColumns = ["AM", "PM", "Eve"];
export const activityHeatmapCells: HeatmapCell[] = [
  { row: "Mon", column: "AM", value: 12 },
  { row: "Mon", column: "PM", value: 28 },
  { row: "Mon", column: "Eve", value: 18 },
  { row: "Tue", column: "AM", value: 16 },
  { row: "Tue", column: "PM", value: 34 },
  { row: "Tue", column: "Eve", value: 22 },
  { row: "Wed", column: "AM", value: 20 },
  { row: "Wed", column: "PM", value: 38 },
  { row: "Wed", column: "Eve", value: 26 },
  { row: "Thu", column: "AM", value: 18 },
  { row: "Thu", column: "PM", value: 42 },
  { row: "Thu", column: "Eve", value: 30 },
  { row: "Fri", column: "AM", value: 14 },
  { row: "Fri", column: "PM", value: 36 },
  { row: "Fri", column: "Eve", value: 24 },
];
