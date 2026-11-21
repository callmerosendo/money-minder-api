import { NotFoundException } from "@nestjs/common";
import { CategoriesService } from "./categories.service";

describe("CategoriesService", () => {
  let prisma: any;
  let cache: any;
  let service: CategoriesService;

  beforeEach(() => {
    prisma = {
      categories: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    cache = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
    service = new CategoriesService(prisma, cache);
  });

  describe("getCategories", () => {
    it("serves the list from cache without touching the database", async () => {
      const cached = [{ id: "c1", name: "Food" }];
      cache.get.mockResolvedValue(cached);

      await expect(service.getCategories("u1", "expense")).resolves.toBe(cached);
      expect(prisma.categories.findMany).not.toHaveBeenCalled();
      expect(cache.set).not.toHaveBeenCalled();
    });

    it("reads the user's own and global categories and caches them for a minute", async () => {
      cache.get.mockResolvedValue(undefined);
      const list = [{ id: "c1", name: "Food" }];
      prisma.categories.findMany.mockResolvedValue(list);

      await expect(service.getCategories("u1")).resolves.toBe(list);

      expect(prisma.categories.findMany).toHaveBeenCalledWith({
        where: { OR: [{ user_id: "u1" }, { user_id: null }] },
        orderBy: { name: "asc" },
      });
      expect(cache.set).toHaveBeenCalledWith("categories_list_u1_all", list, 60_000);
    });

    it("narrows the query by type when one is supplied", async () => {
      cache.get.mockResolvedValue(undefined);
      prisma.categories.findMany.mockResolvedValue([]);

      await service.getCategories("u1", "income");

      expect(prisma.categories.findMany).toHaveBeenCalledWith({
        where: { OR: [{ user_id: "u1" }, { user_id: null }], type: "income" },
        orderBy: { name: "asc" },
      });
      expect(cache.set).toHaveBeenCalledWith("categories_list_u1_income", [], 60_000);
    });
  });

  describe("createCategory", () => {
    it("trims the name and invalidates every cached list for the user", async () => {
      const created = { id: "c1", name: "Coffee", type: "expense" };
      prisma.categories.create.mockResolvedValue(created);

      await expect(
        service.createCategory("u1", { name: "  Coffee  ", type: "expense" }),
      ).resolves.toBe(created);

      expect(prisma.categories.create).toHaveBeenCalledWith({
        data: { user_id: "u1", name: "Coffee", type: "expense" },
      });
      expect(cache.del).toHaveBeenCalledWith("categories_list_u1_all");
      expect(cache.del).toHaveBeenCalledWith("categories_list_u1_income");
      expect(cache.del).toHaveBeenCalledWith("categories_list_u1_expense");
    });
  });

  describe("findOrCreate", () => {
    it("reuses an existing user or global category matched case-insensitively", async () => {
      const existing = { id: "c1", name: "Groceries", type: "expense" };
      prisma.categories.findFirst.mockResolvedValue(existing);

      await expect(service.findOrCreate("u1", " groceries ", "expense")).resolves.toBe(existing);

      expect(prisma.categories.findFirst).toHaveBeenCalledWith({
        where: {
          name: { equals: "groceries", mode: "insensitive" },
          OR: [{ user_id: "u1" }, { user_id: null }],
          type: "expense",
        },
      });
      expect(prisma.categories.create).not.toHaveBeenCalled();
    });

    it("creates a trimmed category when no match exists", async () => {
      prisma.categories.findFirst.mockResolvedValue(null);
      prisma.categories.create.mockResolvedValue({ id: "c2", name: "Rent" });

      await service.findOrCreate("u1", " Rent ", "expense");

      expect(prisma.categories.create).toHaveBeenCalledWith({
        data: { user_id: "u1", name: "Rent", type: "expense" },
      });
    });
  });

  describe("updateCategory", () => {
    it("refuses to edit a global or another user's category", async () => {
      prisma.categories.findFirst.mockResolvedValue(null);

      await expect(
        service.updateCategory("u1", "global-1", { name: "Hacked" }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.categories.update).not.toHaveBeenCalled();
    });

    it("trims the updated name and invalidates the cache", async () => {
      prisma.categories.findFirst.mockResolvedValue({ id: "c1", user_id: "u1" });
      prisma.categories.update.mockResolvedValue({ id: "c1", name: "Food" });

      await service.updateCategory("u1", "c1", { name: " Food " });

      expect(prisma.categories.update).toHaveBeenCalledWith({
        where: { id: "c1" },
        data: { name: "Food" },
      });
      expect(cache.del).toHaveBeenCalledWith("categories_list_u1_all");
    });

    it("omits fields that were not supplied", async () => {
      prisma.categories.findFirst.mockResolvedValue({ id: "c1", user_id: "u1" });
      prisma.categories.update.mockResolvedValue({ id: "c1" });

      await service.updateCategory("u1", "c1", { type: "income" });

      expect(prisma.categories.update).toHaveBeenCalledWith({
        where: { id: "c1" },
        data: { type: "income" },
      });
    });
  });

  describe("deleteCategory", () => {
    it("refuses to delete a global or another user's category", async () => {
      prisma.categories.findFirst.mockResolvedValue(null);

      await expect(service.deleteCategory("u1", "global-1")).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.categories.delete).not.toHaveBeenCalled();
    });

    it("deletes the user's category and invalidates the cache", async () => {
      prisma.categories.findFirst.mockResolvedValue({ id: "c1", user_id: "u1" });

      await expect(service.deleteCategory("u1", "c1")).resolves.toEqual({ deleted: true });

      expect(prisma.categories.delete).toHaveBeenCalledWith({ where: { id: "c1" } });
      expect(cache.del).toHaveBeenCalledWith("categories_list_u1_all");
    });
  });
});
