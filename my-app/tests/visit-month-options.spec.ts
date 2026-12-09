import { expect, test } from "@playwright/test";
import { buildVisitMonthOptions, getNextLocalMidnightDelay } from "../app/dashboard/admin/visit-month-options";

test("builds visit month options from the active year", () => {
  const options2027 = buildVisitMonthOptions(new Date(2027, 0, 15));
  const options2028 = buildVisitMonthOptions(new Date(2028, 5, 1));

  expect(options2027[1]).toEqual({
    value: "2027-01",
    label: "Januari 2027",
    startDate: "2027-01-01",
    endDate: "2027-01-31",
  });
  expect(options2028[6]).toEqual({
    value: "2028-06",
    label: "Juni 2028",
    startDate: "2028-06-01",
    endDate: "2028-06-30",
  });
});

test("schedules visit month option refresh at the next local midnight", () => {
  const delay = getNextLocalMidnightDelay(new Date(2026, 11, 31, 23, 59, 0));

  expect(delay).toBe(60_000);
});
