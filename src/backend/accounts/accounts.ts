import "server-only";

import { eq, sql } from "drizzle-orm";

import { getDb } from "@/backend/db/client";
import { companies, users } from "@/backend/db/schema";

export type Account = { userId: string; companyId: string };

export async function findAccountByEmail(email: string): Promise<Account | null> {
  const [row] = await getDb()
    .select({ userId: users.id, companyId: users.companyId })
    .from(users)
    .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
    .limit(1);
  return row ?? null;
}

export async function createCompanyWithOwner(params: { email: string; companyName: string }): Promise<Account> {
  return getDb().transaction(async (tx) => {
    const [company] = await tx.insert(companies).values({ name: params.companyName }).returning({ id: companies.id });
    const [user] = await tx
      .insert(users)
      .values({ email: params.email, companyId: company.id })
      .returning({ id: users.id });
    return { userId: user.id, companyId: company.id };
  });
}

export async function getCompanyName(companyId: string): Promise<string | null> {
  const [row] = await getDb()
    .select({ name: companies.name })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);
  return row?.name ?? null;
}
