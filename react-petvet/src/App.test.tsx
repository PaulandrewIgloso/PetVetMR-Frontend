import { afterEach, describe, expect, it } from "vitest"
import { cleanup, render, waitFor } from "@testing-library/react"
import App from "./App"

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.history.pushState({}, "", "/")
})

describe("unknown URL paths", () => {
  it("redirects a signed-out visitor from an unknown path to /login", async () => {
    window.history.pushState({}, "", "/anything")

    render(<App />)

    await waitFor(() => expect(window.location.pathname).toBe("/login"))
  })

  it("redirects a signed-in user from an unknown path to /dashboard", async () => {
    localStorage.setItem("token", "test-token")
    localStorage.setItem(
      "user",
      JSON.stringify({ id: 1, username: "admin", email: "admin@example.com", role: "Admin" }),
    )
    window.history.pushState({}, "", "/no-such-page")

    render(<App />)

    await waitFor(() => expect(window.location.pathname).toBe("/dashboard"))
  })
})
