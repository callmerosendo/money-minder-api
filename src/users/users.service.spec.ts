import { NotFoundException } from "@nestjs/common";
import { UsersService } from "./users.service";

describe("UsersService", () => {
  let prisma: any;
  let service: UsersService;

  beforeEach(() => {
    prisma = {
      users: {
        upsert: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };
    service = new UsersService(prisma);
  });

  it("upserts by email so repeated sign-ins never duplicate a user", async () => {
    prisma.users.upsert.mockResolvedValue({ id: "u1" });

    await service.createUser({ email: "ann@example.com", name: "Ann" });

    expect(prisma.users.upsert).toHaveBeenCalledWith({
      where: { email: "ann@example.com" },
      update: { name: "Ann" },
      create: { email: "ann@example.com", name: "Ann", avatar_url: undefined },
    });
  });

  it("keeps the stored name when the profile supplies no new one", async () => {
    prisma.users.upsert.mockResolvedValue({ id: "u1" });

    await service.createUser({ email: "ann@example.com", name: "Ann", avatarUrl: undefined });

    expect(prisma.users.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { name: "Ann" } }),
    );
  });

  it("returns the profile for an existing user", async () => {
    const user = { id: "u1", email: "ann@example.com", name: "Ann" };
    prisma.users.findUnique.mockResolvedValue(user);

    await expect(service.getProfile("u1")).resolves.toBe(user);
    expect(prisma.users.findUnique).toHaveBeenCalledWith({ where: { id: "u1" } });
  });

  it("throws NotFound for an unknown user", async () => {
    prisma.users.findUnique.mockResolvedValue(null);

    await expect(service.getProfile("missing")).rejects.toBeInstanceOf(NotFoundException);
  });

  it("only sends the profile fields that were provided", async () => {
    prisma.users.update.mockResolvedValue({ id: "u1", name: "Annie" });

    await service.updateProfile("u1", { name: "Annie" });

    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { id: "u1" },
      data: { name: "Annie" },
    });
  });

  it("maps avatarUrl to the avatar_url column", async () => {
    prisma.users.update.mockResolvedValue({ id: "u1" });

    await service.updateProfile("u1", { avatarUrl: "https://img.test/a.png" });

    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { id: "u1" },
      data: { avatar_url: "https://img.test/a.png" },
    });
  });

  it("does not blank the name when only the avatar changes", async () => {
    prisma.users.update.mockResolvedValue({ id: "u1" });

    await service.updateProfile("u1", { name: undefined, avatarUrl: "https://img.test/b.png" });

    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { id: "u1" },
      data: { avatar_url: "https://img.test/b.png" },
    });
  });
});
