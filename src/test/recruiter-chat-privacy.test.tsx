/** @vitest-environment jsdom */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RecruiterChat } from "@/components/recruiter-chat";

vi.mock("@ai-sdk/react", async () => {
  const React = await import("react");

  return {
    useChat: () => {
      const [messages, setMessages] = React.useState<
        Array<{
          id: string;
          role: "user";
          parts: Array<{ type: "text"; text: string }>;
        }>
      >([]);

      return {
        messages,
        setMessages,
        sendMessage: ({ text }: { text: string }) => {
          setMessages((current) => [
            ...current,
            { id: "local-message", role: "user", parts: [{ type: "text", text }] },
          ]);
        },
        status: "ready",
        stop: vi.fn(),
      };
    },
  };
});

describe("Recruiter chat privacy", () => {
  it("clears the conversation when the chat is closed", () => {
    const question = "What testing projects are listed?";
    render(<RecruiterChat />);

    fireEvent.click(screen.getByRole("button", { name: "Open recruiter chat" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Ask a question about Samukelo" }), {
      target: { value: question },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(screen.getByText(question)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close chat" }));
    fireEvent.click(screen.getByRole("button", { name: "Open recruiter chat" }));

    expect(screen.queryByText(question)).not.toBeInTheDocument();
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });
});