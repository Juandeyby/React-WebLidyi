import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";
jest.mock("./Landscape", () => () => null);
test("switches the studio language and theme", () => {
  localStorage.setItem("language", "en");
  render(<App />);
  expect(screen.getByText("Radio")).toHaveAttribute("href", "./radio.html");
  fireEvent.click(screen.getByLabelText("Switch to Spanish"));
  expect(screen.getByText("Estudio")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Tema claro"));
  expect(localStorage.getItem("theme")).toBe("light");
});
