import { db } from "~/server/db";
import { getAuth } from "~/server/actions";

// Utilities
function normalizeDate(input?: string | null): Date | null {
  if (!input) return null;
  const d = new Date(input);
  return isNaN(d.getTime()) ? null : d;
}

// Projects
export async function listProjects(input?: { search?: string }) {
  try {
    await getAuth({ required: true });

    const search = input?.search?.trim();
    const projects = await db.project.findMany({
      where: search
        ? {
            title: { contains: search },
          }
        : undefined,
      include: {
        leader: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return projects;
  } catch (error) {
    console.error("listProjects error", error);
    throw error;
  }
}

export async function upsertProject(input: {
  id?: string;
  title: string;
  description?: string;
  startDate?: string | null;
  endDate?: string | null;
  leaderId?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
}) {
  try {
    await getAuth({ required: true });

    if (!input.title || input.title.trim().length === 0) {
      throw new Error("Название обязательно");
    }

    const data = {
      title: input.title.trim(),
      description: input.description?.trim() || null,
      startDate: normalizeDate(input.startDate ?? null),
      endDate: normalizeDate(input.endDate ?? null),
      leaderId: input.leaderId || null,
      contactEmail: input.contactEmail?.trim() || null,
      contactPhone: input.contactPhone?.trim() || null,
    };

    if (input.id) {
      const updated = await db.project.update({
        where: { id: input.id },
        data,
        include: { leader: true },
      });
      return updated;
    } else {
      const created = await db.project.create({
        data,
        include: { leader: true },
      });
      return created;
    }
  } catch (error) {
    console.error("upsertProject error", error);
    throw error;
  }
}

export async function deleteProject(input: { id: string }) {
  try {
    await getAuth({ required: true });
    return await db.project.delete({ where: { id: input.id } });
  } catch (error) {
    console.error("deleteProject error", error);
    throw error;
  }
}

// Leaders
export async function listLeaders(input?: { search?: string }) {
  try {
    await getAuth({ required: true });

    const search = input?.search?.trim();
    const leaders = await db.leader.findMany({
      where: search
        ? {
            fullName: { contains: search },
          }
        : undefined,
      orderBy: { fullName: "asc" },
    });
    return leaders;
  } catch (error) {
    console.error("listLeaders error", error);
    throw error;
  }
}

export async function upsertLeader(input: {
  id?: string;
  fullName: string;
  position?: string | null;
  email?: string | null;
  phone?: string | null;
}) {
  try {
    await getAuth({ required: true });

    if (!input.fullName || input.fullName.trim().length === 0) {
      throw new Error("ФИО обязательно");
    }

    const data = {
      fullName: input.fullName.trim(),
      position: input.position?.trim() || null,
      email: input.email?.trim() || null,
      phone: input.phone?.trim() || null,
    };

    if (input.id) {
      return await db.leader.update({
        where: { id: input.id },
        data,
      });
    } else {
      return await db.leader.create({ data });
    }
  } catch (error) {
    console.error("upsertLeader error", error);
    throw error;
  }
}

export async function deleteLeader(input: { id: string }) {
  try {
    await getAuth({ required: true });
    // Set leaderId to null for related projects (onDelete: SetNull ensures referential integrity)
    return await db.leader.delete({ where: { id: input.id } });
  } catch (error) {
    console.error("deleteLeader error", error);
    throw error;
  }
}

export async function getLeader(input: { id: string }) {
  try {
    await getAuth({ required: true });
    return await db.leader.findUnique({
      where: { id: input.id },
      include: {
        projects: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            title: true,
            startDate: true,
            endDate: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("getLeader error", error);
    throw error;
  }
}
