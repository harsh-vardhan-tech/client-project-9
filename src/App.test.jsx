import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { sanitizeInput, validateArtworkInput } from "./utils/catalog";

describe("Infinite Scroll Artwork Catalog (ENG-84523)", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  describe("Security & Validation", () => {
    test("sanitizes XSS injection strings before storing in state", () => {
      const dirty = '<script>alert(1)</script>Marble Bust<img src=x onerror=alert(2)>';
      const cleaned = sanitizeInput(dirty);

      expect(cleaned).not.toContain("<script>");
      expect(cleaned).not.toContain("<img");
      expect(cleaned).not.toContain("onerror=");
      expect(cleaned).toContain("Marble Bust");
    });

    test("blocks invalid artwork fields and returns field-level messages", () => {
      const result = validateArtworkInput({
        accessionId: "bad id!",
        title: "",
        artist: "",
        department: "",
        gallery: "",
        year: "99999"
      });

      expect(result.isValid).toBe(false);
      expect(result.errors.accessionId).toBeTruthy();
      expect(result.errors.title).toBeTruthy();
      expect(result.errors.artist).toBeTruthy();
      expect(result.errors.department).toBeTruthy();
      expect(result.errors.gallery).toBeTruthy();
      expect(result.errors.year).toBeTruthy();
    });
  });

  describe("Happy Path, Infinite Scroll & Telemetry", () => {
    test("renders first batch and loads additional artworks when loading more", async () => {
      const user = userEvent.setup();
      render(<App syncDelayMs={0} />);

      expect(await screen.findByText("Evening Study Over the Thames")).toBeInTheDocument();
      expect(screen.getByText(/Showing 10 of 24 artworks/i)).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /Load More Artworks/i }));

      expect(await screen.findByText(/Showing 20 of 24 artworks/i)).toBeInTheDocument();
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining("[Analytics] User interacted with Infinite Scroll Artwork Catalog")
      );
    });

    test("adds a new sanitized artwork and updates status", async () => {
      const user = userEvent.setup();
      render(<App syncDelayMs={0} />);

      await screen.findByText("Evening Study Over the Thames");

      await user.type(screen.getByLabelText(/Accession ID/i), "AM-2026-099");
      await user.type(
        screen.getByLabelText(/Artwork Title/i),
        "<script>xss()</script>Obsidian Relief"
      );
      await user.type(screen.getByLabelText(/Artist Name/i), "Elena Rostova");
      await user.selectOptions(screen.getByLabelText(/^Department$/i), "Sculpture");
      await user.type(screen.getByLabelText(/Gallery Location/i), "Wing B - Gallery 210");
      await user.type(screen.getByLabelText(/Year/i), "2024");

      await user.click(screen.getByRole("button", { name: /Add Artwork/i }));

      expect(await screen.findByText("Obsidian Relief")).toBeInTheDocument();
      expect(document.querySelector("script")).toBeNull();
    });
  });

  describe("Unhappy Path (Empty State, Bad Connectivity, Invalid Inputs)", () => {
    test("shows 'No data found' when search matches no artworks", async () => {
      const user = userEvent.setup();
      render(<App syncDelayMs={0} />);

      await screen.findByText("Evening Study Over the Thames");

      await user.type(screen.getByLabelText(/Search Catalog/i), "zzz-nonexistent-artwork");

      expect(screen.getByText("No data found")).toBeInTheDocument();
    });

    test("prevents invalid submission and highlights offending fields in red", async () => {
      const user = userEvent.setup();
      render(<App syncDelayMs={0} />);

      await screen.findByText("Evening Study Over the Thames");

      await user.click(screen.getByRole("button", { name: /Add Artwork/i }));

      const titleInput = screen.getByLabelText(/Artwork Title/i);
      const artistInput = screen.getByLabelText(/Artist Name/i);

      expect(titleInput).toHaveAttribute("aria-invalid", "true");
      expect(titleInput).toHaveClass("input-invalid");
      expect(artistInput).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByRole("alert")).toHaveTextContent(/highlighted field/i);
    });

    test("displays loading indicator on slow 3G and preserves local state when offline", async () => {
      vi.useFakeTimers();
      render(<App syncDelayMs={500} />);

      expect(screen.getByRole("status")).toHaveTextContent(/Loading/i);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(550);
      });

      expect(screen.getByText("Evening Study Over the Thames")).toBeInTheDocument();

      fireEvent.click(screen.getByLabelText(/Simulate Offline/i));
      fireEvent.click(screen.getByRole("button", { name: /Load More Artworks/i }));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(550);
      });

      expect(screen.getByText(/Offline or spotty connection detected/i)).toBeInTheDocument();

      vi.useRealTimers();
      await waitFor(() => {
        expect(screen.getByText("Evening Study Over the Thames")).toBeInTheDocument();
      });
    });
  });
});
