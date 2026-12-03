import { fireEvent, render, screen } from "@testing-library/react-native";
import { useForm } from "react-hook-form";
import { colors } from "@/shared/ui/theme";
import { ChoiceGroup } from "./ChoiceGroup";

function Durations() {
  const form = useForm<{ durationMinutes: string }>({ defaultValues: { durationMinutes: "90" } });
  return (
    <ChoiceGroup
      control={form.control}
      name="durationMinutes"
      label="Thời lượng mỗi buổi"
      options={["60", "90", "120"].map((value) => ({ value, label: `${value} phút` }))}
    />
  );
}

describe("ChoiceGroup (v2 PH04 146:1126, #278)", () => {
  it("fills the chosen chip with primary and a white tick, and announces it as checked", async () => {
    await render(<Durations />);

    expect(screen.getByRole("radio", { name: "90 phút" })).toBeChecked();
    expect(screen.getByText("90 phút")).toHaveStyle({ color: colors.onPrimary });
    expect(screen.getByRole("radio", { name: "90 phút" })).toHaveStyle({ backgroundColor: colors.primary });
    expect(screen.getByRole("radio", { name: "60 phút" })).toHaveStyle({ backgroundColor: colors.card });

    await fireEvent.press(screen.getByRole("radio", { name: "60 phút" }));
    expect(screen.getByRole("radio", { name: "60 phút" })).toBeChecked();
    expect(screen.getByText("60 phút")).toHaveStyle({ color: colors.onPrimary });
    expect(screen.getByText("90 phút")).toHaveStyle({ color: colors.text });
  });
});
