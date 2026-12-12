import { Test } from "@nestjs/testing";
import { PhrasesService } from "./phrases.service";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import * as phrases from "../phrases.json";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

describe("PhrasesService", () => {
  let service: PhrasesService;
  const store = new Map<string, unknown>();

  const cacheMock = {
    get: jest.fn(async (key: string) => store.get(key)),
    set: jest.fn(async (key: string, value: unknown) => {
      store.set(key, value);
    }),
  };

  beforeEach(async () => {
    store.clear();
    jest.clearAllMocks();
    // fixed date so the "phrase of the day" is deterministic (Jan 15, local time)
    jest.useFakeTimers().setSystemTime(new Date(2026, 0, 15));

    const moduleRef = await Test.createTestingModule({
      providers: [PhrasesService, { provide: CACHE_MANAGER, useValue: cacheMock }],
    }).compile();

    service = moduleRef.get(PhrasesService);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("picks the phrase by day of month", async () => {
    const result = await service.getDailyPhrase();

    expect(result).toEqual(phrases[15 % phrases.length]);
  });

  it("caches the daily phrase and reuses it", async () => {
    const first = await service.getDailyPhrase();
    const setCallsAfterFirst = cacheMock.set.mock.calls.length;

    const second = await service.getDailyPhrase();

    expect(cacheMock.set).toHaveBeenCalledWith("daily_phrase_15", first, DAY_IN_MS);
    expect(second).toEqual(first);
    expect(cacheMock.set).toHaveBeenCalledTimes(setCallsAfterFirst); // no new writes
  });

  it("uses a new cache key when the day changes", async () => {
    await service.getDailyPhrase();

    jest.setSystemTime(new Date(2026, 0, 16));
    await service.getDailyPhrase();

    expect(cacheMock.set).toHaveBeenCalledWith("daily_phrase_16", expect.anything(), DAY_IN_MS);
  });
});
