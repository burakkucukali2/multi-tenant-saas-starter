import { AppError } from "../index";
import { getErrorMessage, isAppError } from "../utils";

describe("AppError", () => {
  it("constructs with message and status", () => {
    const err = new AppError("Not Found", 404);
    expect(err.message).toBe("Not Found");
    expect(err.status).toBe(404);
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
  });

  it("defaults status to 400 when not provided", () => {
    const err = new AppError("Bad Request");
    expect(err.status).toBe(400);
  });

  it("preserves the error name as Error", () => {
    const err = new AppError("Test", 500);
    expect(err.name).toBe("Error");
  });

  it("constructs common HTTP errors correctly", () => {
    expect(new AppError("Unauthorized", 401).status).toBe(401);
    expect(new AppError("Forbidden", 403).status).toBe(403);
    expect(new AppError("Internal error", 500).status).toBe(500);
  });
});

describe("isAppError", () => {
  it("returns true for AppError instance", () => {
    expect(isAppError(new AppError("test", 400))).toBe(true);
  });

  it("returns false for plain Error", () => {
    expect(isAppError(new Error("test"))).toBe(false);
  });

  it("returns false for non-error values", () => {
    expect(isAppError(null)).toBe(false);
    expect(isAppError(undefined)).toBe(false);
    expect(isAppError("string")).toBe(false);
    expect(isAppError(42)).toBe(false);
    expect(isAppError({})).toBe(false);
  });
});

describe("getErrorMessage", () => {
  it("returns message from Error instance", () => {
    expect(getErrorMessage(new Error("some error"))).toBe("some error");
  });

  it("returns message from AppError instance", () => {
    expect(getErrorMessage(new AppError("app error", 422))).toBe("app error");
  });

  it("returns fallback for non-Error values", () => {
    expect(getErrorMessage(null)).toBe("Something went wrong");
    expect(getErrorMessage(undefined)).toBe("Something went wrong");
    expect(getErrorMessage(42)).toBe("Something went wrong");
    expect(getErrorMessage("raw string")).toBe("Something went wrong");
    expect(getErrorMessage({ message: "tricky" })).toBe("Something went wrong");
  });
});
