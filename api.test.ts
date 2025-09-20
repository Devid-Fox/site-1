import { expect } from "expect";
import { upsertLeader, deleteLeader } from "./api";

async function testUpsertLeader() {
  const created = await upsertLeader({
    fullName: "Тест Руководитель",
    position: "Должность",
    email: "test@example.com",
    phone: "+7 000 000 00 00",
  });

  expect(created).toHaveProperty("id");
  expect(created.fullName).toBe("Тест Руководитель");

  // cleanup
  await deleteLeader({ id: created.id });
}

type TestResult = {
  passedTests: string[];
  failedTests: { name: string; error: string }[];
};

export async function _runApiTests() {
  const result: TestResult = { passedTests: [], failedTests: [] };
  const tests = [testUpsertLeader];

  for (const t of tests) {
    try {
      await t();
      result.passedTests.push(t.name);
    } catch (e) {
      result.failedTests.push({
        name: t.name,
        error: e instanceof Error ? e.message : "Unknown error",
      });
    }
  }

  return result;
}