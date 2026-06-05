export type VisitMonthOption = {
  value: string;
  label: string;
  startDate?: string;
  endDate?: string;
};

const INDONESIAN_MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function toDateParam(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getNextLocalMidnightDelay(baseDate = new Date()): number {
  const nextMidnight = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + 1,
  );

  return Math.max(1_000, nextMidnight.getTime() - baseDate.getTime());
}

export function buildVisitMonthOptions(baseDate = new Date()): VisitMonthOption[] {
  const year = baseDate.getFullYear();
  const options: VisitMonthOption[] = [
    { value: "all", label: "Semua Bulan" },
  ];

  for (let monthIndex = 0; monthIndex < 12; monthIndex += 1) {
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const value = `${year}-${String(monthIndex + 1).padStart(2, "0")}`;

    options.push({
      value,
      label: `${INDONESIAN_MONTH_NAMES[monthIndex]} ${year}`,
      startDate: toDateParam(firstDay),
      endDate: toDateParam(lastDay),
    });
  }

  return options;
}
