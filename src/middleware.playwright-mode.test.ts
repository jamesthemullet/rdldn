import { describe, expect, test, vi } from "vitest";

process.env.PLAYWRIGHT = "true";

const { onRequest } = await import("./middleware.js");

describe("onRequest in Playwright test mode", () => {
	test("stubs a signed-out auth object on context.locals and calls next", async () => {
		const redirect = vi.fn((url: string) => new Response(null, { status: 302, headers: { Location: url } }));
		const context = {
			request: new Request("http://localhost/"),
			locals: {} as { auth?: () => { userId: string | null; redirectToSignIn: () => Response } },
			redirect,
		};
		const next = vi.fn(() => new Response("next"));

		const result = await onRequest(context as never, next as never);

		expect(next).toHaveBeenCalled();
		expect(await (result as Response).text()).toBe("next");

		const auth = context.locals.auth?.();
		expect(auth?.userId).toBeNull();

		auth?.redirectToSignIn();
		expect(redirect).toHaveBeenCalledWith("/sign-in/");
	});
});
