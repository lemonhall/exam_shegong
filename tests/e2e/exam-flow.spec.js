import { expect, test } from "@playwright/test";

test.describe("REQ-0001-003/004/005 static exam flow", () => {
  test("user can enter simulation, answer, submit, and see wrong question entry", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "全国社工考试题库" })).toBeVisible();
    await expect(page.getByText("原创改写候选题，不含官方真题原文")).toBeVisible();
    await expect(page.getByText("当前未完成人工审定，不能当作正式备考题库")).toBeVisible();
    await expect(page.getByTestId("question-total")).toContainText(/\d+/);

    await page.locator(".hero").getByRole("button", { name: "开始模拟" }).click();
    await expect(page.getByTestId("question-card")).toBeVisible();
    await expect(page.getByText(/参考：SWEXAM-/)).toBeVisible();

    await page.getByTestId("option-B").click();
    await page.getByRole("button", { name: "提交本题" }).click();
    await expect(page.getByTestId("answer-result")).toBeVisible();
    await page.getByRole("button", { name: "交卷" }).click();
    await expect(page.getByTestId("exam-score")).toContainText("模拟得分");

    await page.getByRole("button", { name: "查看错题" }).click();
    await expect(page.getByTestId("wrong-count")).not.toHaveText("0");
    await expect(page.getByTestId("question-card")).toBeVisible();
  });
});
