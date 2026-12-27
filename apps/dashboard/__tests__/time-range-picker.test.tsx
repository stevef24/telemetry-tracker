import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeRangePicker } from "@/app/components/dashboard/TimeRangePicker";
import { parseTimeRangeOrDefault } from "@/lib/time-range";

const push = vi.fn();

vi.mock("@/lib/use-dashboard-navigation", () => ({
  useDashboardNavigation: () => ({ push, isPending: false }),
}));

function picker(key: string) {
  const params = { range: key };
  const range = parseTimeRangeOrDefault(params);
  return (
    <TimeRangePicker
      path="/dashboard"
      currentParams={params}
      range={{ ...range, gte: range.gte.toISOString(), lte: range.lte.toISOString() }}
    />
  );
}

describe("TimeRangePicker accessibility", () => {
  afterEach(() => {
    cleanup();
    push.mockClear();
  });

  it("moves the pressed state from 24 hours to 7 days when the range changes", () => {
    const { rerender } = render(picker("24h"));
    const trigger = screen.getByRole("button", { name: "Filter time range" });
    fireEvent.click(trigger);

    expect(screen.getByRole("button", { pressed: true }).textContent).toBe("24 hours");
    fireEvent.click(screen.getByRole("button", { name: "7 days", pressed: false }));
    expect(push).toHaveBeenCalledWith("/dashboard?range=7d");

    rerender(picker("7d"));
    fireEvent.click(trigger);
    expect(screen.getByRole("button", { pressed: true }).textContent).toBe("7 days");
    expect(screen.getByRole("button", { name: "24 hours", pressed: false })).toBeTruthy();
  });

  it("labels the custom relative range and applies it on Enter", () => {
    render(picker("24h"));
    fireEvent.click(screen.getByRole("button", { name: "Filter time range" }));

    const input = screen.getByRole("textbox", { name: "Custom relative time range" });
    fireEvent.change(input, { target: { value: "2h" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/dashboard?range=2h");
  });
});
