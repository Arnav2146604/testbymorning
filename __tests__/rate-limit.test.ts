import { describe, it, expect, beforeEach } from "vitest";
import { checkRateLimit, RATE_LIMITS } from "@/lib/rate-limit";

describe("Rate Limiter", () => {
  it("should allow requests within limit", () => {
    const config = { prefix: "test-allow", limit: 5, window: 60000 };
    const result = checkRateLimit("user-1", config);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it("should block requests exceeding limit", () => {
    const config = { prefix: "test-block", limit: 3, window: 60000 };

    checkRateLimit("user-2", config); // 1
    checkRateLimit("user-2", config); // 2
    checkRateLimit("user-2", config); // 3
    const result = checkRateLimit("user-2", config); // 4 - should be blocked

    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("should track different users independently", () => {
    const config = { prefix: "test-users", limit: 2, window: 60000 };

    checkRateLimit("user-a", config);
    checkRateLimit("user-a", config);
    const userAResult = checkRateLimit("user-a", config); // 3rd - blocked

    const userBResult = checkRateLimit("user-b", config); // 1st - allowed

    expect(userAResult.allowed).toBe(false);
    expect(userBResult.allowed).toBe(true);
  });

  it("should track different prefixes independently", () => {
    const config1 = { prefix: "test-prefix-1", limit: 1, window: 60000 };
    const config2 = { prefix: "test-prefix-2", limit: 1, window: 60000 };

    checkRateLimit("user-c", config1); // 1st on prefix-1
    const result1 = checkRateLimit("user-c", config1); // 2nd - blocked

    const result2 = checkRateLimit("user-c", config2); // 1st on prefix-2 - allowed

    expect(result1.allowed).toBe(false);
    expect(result2.allowed).toBe(true);
  });

  it("should include resetAt date", () => {
    const config = { prefix: "test-reset", limit: 5, window: 60000 };
    const result = checkRateLimit("user-d", config);
    expect(result.resetAt).toBeInstanceOf(Date);
    expect(result.resetAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("should have correct preset configurations", () => {
    expect(RATE_LIMITS.freeScan.limit).toBe(3);
    expect(RATE_LIMITS.smartTailor.limit).toBe(20);
    expect(RATE_LIMITS.authAttempt.limit).toBe(10);
    expect(RATE_LIMITS.passwordReset.limit).toBe(3);
  });
});
