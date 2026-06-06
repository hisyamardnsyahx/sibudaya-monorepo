import { expect, test } from "@playwright/test";
import { shouldRenderPreviewAsImage } from "../app/dashboard/components/file-preview";

test("renders image preview as image when title has image extension", () => {
  expect(
    shouldRenderPreviewAsImage({
      title: "foto-ktp.jpg",
      url: "blob:http://localhost:3000/preview-id",
    }),
  ).toBe(true);
});

test("renders image preview as image when url has image extension", () => {
  expect(
    shouldRenderPreviewAsImage({
      title: "Preview File",
      url: "/api/v1/files/sertifikat.png?token=abc",
    }),
  ).toBe(true);
});

test("keeps pdf preview in iframe renderer", () => {
  expect(
    shouldRenderPreviewAsImage({
      title: "proposal.pdf",
      url: "blob:http://localhost:3000/pdf-id",
    }),
  ).toBe(false);
});
