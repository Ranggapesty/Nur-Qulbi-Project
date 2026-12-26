import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { OtpCodeInput } from "@/components/molecules/OtpCodeInput";

function boxes() {
  return Array.from({ length: 6 }, (_, index) =>
    screen.getByLabelText(`Digit kode reset ${index + 1}`),
  );
}

describe("OtpCodeInput", () => {
  it("fills 6 separate boxes and advances focus as digits are typed", () => {
    const onChange = vi.fn();
    render(<OtpCodeInput value="" onChange={onChange} />);

    const inputs = boxes();
    expect(inputs).toHaveLength(6);
    expect(inputs[0]).toHaveFocus();

    fireEvent.change(inputs[0], { target: { value: "1" } });
    expect(onChange).toHaveBeenLastCalledWith("1");
    expect(inputs[1]).toHaveFocus();

    fireEvent.change(inputs[1], { target: { value: "2" } });
    expect(onChange).toHaveBeenLastCalledWith("2");
  });

  it("distributes a pasted 6-digit code across all boxes", () => {
    const onChange = vi.fn();
    render(<OtpCodeInput value="" onChange={onChange} />);

    fireEvent.paste(boxes()[0], {
      clipboardData: { getData: () => "359431" },
    });

    expect(onChange).toHaveBeenCalledWith("359431");
  });

  it("clears the current digit on backspace and moves back when empty", () => {
    const onChange = vi.fn();
    function Wrapper() {
      const [value, setValue] = useState("12");
      return (
        <OtpCodeInput
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      );
    }
    render(<Wrapper />);

    const inputs = boxes();
    inputs[1].focus();
    fireEvent.keyDown(inputs[1], { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("1");

    inputs[1].focus();
    fireEvent.keyDown(inputs[1], { key: "Backspace" });
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(inputs[0]).toHaveFocus();
  });

  it("shakes and turns red briefly when errorPulse increments", () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <OtpCodeInput value="000000" onChange={vi.fn()} errorPulse={0} />,
      );
      const group = screen.getByRole("group", { name: "Kode reset 6 digit" });
      expect(group.className).not.toContain("animate-shake");

      rerender(<OtpCodeInput value="000000" onChange={vi.fn()} errorPulse={1} />);
      expect(group.className).toContain("animate-shake");
      expect(boxes()[0]).toHaveAttribute("aria-invalid", "true");
      expect(boxes()[0].className).toContain("border-red-500");

      act(() => {
        vi.advanceTimersByTime(700);
      });
      expect(group.className).not.toContain("animate-shake");
      expect(boxes()[0]).toHaveAttribute("aria-invalid", "false");
    } finally {
      vi.useRealTimers();
    }
  });
});
