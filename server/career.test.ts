import { afterEach, describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import { careerRouter, profileSchema, studentStateSchema } from "./career";
import { getDb } from "./db";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({ getDb: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.mocked(getDb).mockReset();
});

const validProfile = {
  name: "Asha",
  education: "College · Year 1",
  interests: ["Technology", "Design"],
  subjects: ["Computer science", "Mathematics"],
  skills: ["HTML", "Python"],
  career: "I don't know yet",
  goal: "Explore a career that fits me",
  strengths: "Curious and persistent",
  growth: "Building confidence",
  workStyle: "A mix of solo and teamwork",
};

const validState = {
  profile: validProfile,
  onboarded: true,
  completed: [],
  saved: [],
  tasks: [],
};

function createContext(
  remoteAddress = "198.51.100.20",
  userId?: number
): TrpcContext {
  const user =
    userId === undefined
      ? null
      : {
          id: userId,
          openId: `user-${userId}`,
          email: `user-${userId}@example.test`,
          name: "Test Student",
          loginMethod: "test",
          role: "user" as const,
          createdAt: new Date("2025-01-01T00:00:00Z"),
          updatedAt: new Date("2025-01-01T00:00:00Z"),
          lastSignedIn: new Date("2025-01-01T00:00:00Z"),
        };
  return {
    user,
    req: {
      socket: { remoteAddress },
      headers: {},
      protocol: "https",
    } as unknown as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function stubAi(responseBody: unknown, status = 200) {
  const fetchMock = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify(responseBody), { status }))
    );
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("MANUS_API_URL", "https://ai.example.test/");
  vi.stubEnv("MANUS_API_KEY", "test-server-key");
  return fetchMock;
}

function completion(content: string) {
  return { choices: [{ message: { content } }] };
}

function roadmapPayload(stepCount = 8) {
  const resourceKeys = [
    "freecodecamp",
    "cs50",
    "mdn",
    "github",
    "kaggle",
    "figma",
    "explore",
    "projects",
  ];
  return {
    guidance:
      "Keep exploring practical options and build confidence through small, steady steps.",
    steps: Array.from({ length: stepCount }, (_, index) => ({
      title: `Step ${index + 1}: learn and try`,
      description: `A practical, profile-aware learning step ${index + 1}.`,
      time: "1–2 weeks",
      difficulty: index < 3 ? "Beginner" : "Intermediate",
      assignment: `Complete a small activity for step ${index + 1} and note what you learned.`,
      resourceKey: resourceKeys[index % resourceKeys.length],
    })),
  };
}

describe("career workspace schemas", () => {
  it("enforces the new optional fields and limits while stripping unknown fields", () => {
    const submissions = Array.from({ length: 200 }, (_, index) => ({
      resourceId: `project-${index}`,
      url: `https://github.com/student/project-${index}`,
      submittedAt: "2026-12-03T09:00:00Z",
    }));
    const parsed = studentStateSchema.parse({
      ...validState,
      taskDate: "2026-12-03",
      isDemo: false,
      roadmapSource: "starter",
      roadmap: [
        {
          id: "step-0",
          title: "Explore",
          description: "Compare options.",
          time: "1 week",
          difficulty: "Beginner",
          assignment: "Write down three interests.",
          url: "/discover",
          resource: "PathPilot · Career discovery",
          unexpected: true,
        },
      ],
      projectSubmissions: submissions,
      unknownField: "must be stripped",
    });
    expect(parsed.projectSubmissions).toHaveLength(200);
    expect(parsed.roadmap?.[0]).not.toHaveProperty("unexpected");
    expect(parsed).not.toHaveProperty("unknownField");
    expect(
      studentStateSchema.safeParse({ ...validState, taskDate: "2026-12-030" })
        .success
    ).toBe(false);
    expect(
      studentStateSchema.safeParse({
        ...validState,
        projectSubmissions: [...submissions, submissions[0]],
      }).success
    ).toBe(false);
    expect(
      studentStateSchema.safeParse({
        ...validState,
        projectSubmissions: [
          {
            resourceId: "project",
            url: "http://github.com/student/repo",
            submittedAt: "today",
          },
        ],
      }).success
    ).toBe(false);
    expect(
      studentStateSchema.safeParse({
        ...validState,
        projectSubmissions: [
          {
            resourceId: "project",
            url: "https://github.com.evil.test/student/repo",
            submittedAt: "today",
          },
        ],
      }).success
    ).toBe(false);
    expect(
      studentStateSchema.safeParse({
        ...validState,
        projectSubmissions: [
          {
            resourceId: "project",
            url: "https://github.com/student/repo/issues",
            submittedAt: "today",
          },
        ],
      }).success
    ).toBe(false);
    expect(
      studentStateSchema.safeParse({
        ...validState,
        roadmapSource: "generated",
      }).success
    ).toBe(false);
    expect(
      studentStateSchema.safeParse({
        ...validState,
        roadmap: Array.from({ length: 31 }, () => parsed.roadmap![0]),
      }).success
    ).toBe(false);
  });

  it("retains profile length and collection limits", () => {
    expect(
      profileSchema.safeParse({ ...validProfile, name: "x".repeat(101) })
        .success
    ).toBe(false);
    expect(
      profileSchema.safeParse({
        ...validProfile,
        skills: Array.from({ length: 61 }, () => "skill"),
      }).success
    ).toBe(false);
  });
});

describe("career procedures", () => {
  it("rejects unauthenticated workspace loads and saves before accessing the database", async () => {
    const caller = careerRouter.createCaller(createContext());
    await expect(caller.load({ accountId: 1 })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(
      caller.save({ accountId: 1, state: validState })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(getDb).not.toHaveBeenCalled();
  });

  it("keeps workspace reads and writes scoped to the authenticated owner", async () => {
    const row = {
      state: validState,
      updatedAt: new Date("2026-12-03T09:00:00Z"),
    };
    const limit = vi.fn().mockResolvedValue([row]);
    const where = vi.fn().mockReturnValue({ limit });
    const from = vi.fn().mockReturnValue({ where });
    const select = vi.fn().mockReturnValue({ from });
    const onDuplicateKeyUpdate = vi.fn().mockResolvedValue(undefined);
    const values = vi.fn().mockReturnValue({ onDuplicateKeyUpdate });
    const insert = vi.fn().mockReturnValue({ values });
    vi.mocked(getDb).mockResolvedValue({ select, insert } as never);

    const caller = careerRouter.createCaller(createContext("203.0.113.6", 47));
    const loaded = await caller.load({ accountId: 47 });
    expect(loaded?.state.profile.name).toBe("Asha");
    expect(where).toHaveBeenCalledOnce();
    const stateWithUnknownField = { ...validState, unknownField: "stripped" };
    expect(
      await caller.save({ accountId: 47, state: stateWithUnknownField })
    ).toEqual({ saved: true });
    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 47,
        state: expect.not.objectContaining({ unknownField: "stripped" }),
      })
    );
    expect(onDuplicateKeyUpdate).toHaveBeenCalledOnce();
  });

  it("rejects workspace account ID mismatches before database access", async () => {
    const caller = careerRouter.createCaller(createContext("203.0.113.7", 48));
    await expect(caller.load({ accountId: 47 })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(
      caller.save({ accountId: 47, state: validState })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(getDb).not.toHaveBeenCalled();
  });

  it("parses successful AI mentor responses using the selected model", async () => {
    const fetchMock = stubAi(
      completion("Start with one manageable experiment this week.")
    );
    const caller = careerRouter.createCaller(createContext("198.51.100.31"));
    await expect(
      caller.ask({ message: "What could I try first?", profile: validProfile })
    ).resolves.toEqual({
      answer: "Start with one manageable experiment this week.",
      model: "gpt-6-luna",
    });
    const [url, options] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://ai.example.test/v1/chat/completions");
    expect(JSON.parse(String(options.body))).toMatchObject({
      model: "gpt-6-luna",
      max_completion_tokens: 1100,
      reasoning: { effort: "low" },
    });
  });

  it("creates a strict structured AI roadmap and assigns every URL from the server catalog", async () => {
    const payload = roadmapPayload();
    const fetchMock = stubAi(completion(JSON.stringify(payload)));
    const caller = careerRouter.createCaller(createContext("198.51.100.32"));
    const result = await caller.plan({ profile: validProfile });

    expect(result).toMatchObject({ guidance: payload.guidance, source: "ai" });
    expect(result.roadmap).toHaveLength(8);
    expect(result.roadmap.map(step => step.id)).toEqual(
      Array.from({ length: 8 }, (_, index) => `step-${index}`)
    );
    expect(result.roadmap[0]).toMatchObject({
      url: "https://www.freecodecamp.org/learn/",
      resource: "freeCodeCamp · Learn",
    });
    expect(result.roadmap[6]?.url).toBe("/discover");
    expect(result.roadmap[7]?.url).toBe("/projects");

    const [url, options] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const body = JSON.parse(String(options.body));
    expect(url).toBe("https://ai.example.test/v1/chat/completions");
    expect(body).toMatchObject({
      model: "gpt-6-luna",
      max_completion_tokens: 2000,
      reasoning: { effort: "low" },
    });
    expect(body.response_format).toMatchObject({
      type: "json_schema",
      json_schema: { name: "career_roadmap", strict: true },
    });
    expect(body.response_format.json_schema.schema.additionalProperties).toBe(
      false
    );
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("rejects malformed roadmap output, including model-supplied URL fields, with a retryable error", async () => {
    const tooFewSteps = roadmapPayload(5);
    stubAi(completion(JSON.stringify(tooFewSteps)));
    const malformedCaller = careerRouter.createCaller(
      createContext("198.51.100.33")
    );
    await expect(
      malformedCaller.plan({ profile: validProfile })
    ).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR",
      message: expect.stringContaining("retry"),
    });

    const attemptedUrl = roadmapPayload();
    Object.assign(attemptedUrl.steps[0], {
      url: "https://attacker.example/track",
    });
    stubAi(completion(JSON.stringify(attemptedUrl)));
    const urlCaller = careerRouter.createCaller(createContext("198.51.100.34"));
    await expect(
      urlCaller.plan({ profile: validProfile })
    ).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR",
      message: expect.stringContaining("retry"),
    });
  });

  it("uses the same 12-request IP rate limit for public AI procedures", async () => {
    const fetchMock = stubAi(completion("A useful answer."));
    const caller = careerRouter.createCaller(createContext("203.0.113.88"));
    for (let index = 0; index < 12; index++)
      await caller.ask({ message: `Question ${index}` });
    await expect(
      caller.ask({ message: "One more question" })
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(fetchMock).toHaveBeenCalledTimes(12);

    const planCaller = careerRouter.createCaller(createContext("203.0.113.89"));
    const planFetch = stubAi(completion(JSON.stringify(roadmapPayload(6))));
    for (let index = 0; index < 12; index++)
      await planCaller.plan({ profile: validProfile });
    await expect(
      planCaller.plan({ profile: validProfile })
    ).rejects.toBeInstanceOf(TRPCError);
    await expect(
      planCaller.plan({ profile: validProfile })
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(planFetch).toHaveBeenCalledTimes(12);
  });
});
