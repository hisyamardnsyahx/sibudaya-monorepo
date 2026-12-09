export type RiwayatPackageRow = {
  status: string;
  paket: string;
};

export type ApprovedPackageCount = {
  name: string;
  count: number;
};

type BuildApprovedPackagesInput = {
  rows: readonly RiwayatPackageRow[];
  activePackageNames: readonly string[];
  hasDateFilter: boolean;
};

function cleanPackageName(value: string): string {
  return value.trim();
}

export function buildApprovedPackages({
  rows,
  activePackageNames,
  hasDateFilter,
}: BuildApprovedPackagesInput): ApprovedPackageCount[] {
  const counts = new Map<string, number>();

  rows
    .filter((row) => row.status === "selesai")
    .forEach((row) => {
      const name = cleanPackageName(row.paket);
      if (!name || name === "-") return;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    });

  if (hasDateFilter) {
    return Array.from(counts, ([name, count]) => ({ name, count }));
  }

  const seen = new Set<string>();
  return activePackageNames.flatMap((packageName) => {
    const name = cleanPackageName(packageName);
    if (!name || seen.has(name)) return [];
    seen.add(name);
    return [{ name, count: counts.get(name) ?? 0 }];
  });
}
