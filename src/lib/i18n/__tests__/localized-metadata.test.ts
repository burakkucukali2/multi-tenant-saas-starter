import { mergePageMetadataCopy } from "@lib/i18n/page-metadata-messages";
import en from "@/messages/en.json";
import tr from "@/messages/tr.json";

describe("mergePageMetadataCopy", () => {
  it("uses localized strings when present", () => {
    const result = mergePageMetadataCopy("adminBilling", tr as typeof en, en);
    expect(result.title).toBe(tr.metadata.pages.adminBilling.title);
    expect(result.description).toBe(tr.metadata.pages.adminBilling.description);
  });

  it("falls back to English when a localized page entry is missing", () => {
    const restPages = { ...tr.metadata.pages };
    delete restPages.adminBilling;
    const partial = {
      ...tr,
      metadata: {
        ...tr.metadata,
        pages: restPages,
      },
    } as typeof en;
    const result = mergePageMetadataCopy("adminBilling", partial, en);
    expect(result.title).toBe(en.metadata.pages.adminBilling.title);
    expect(result.description).toBe(en.metadata.pages.adminBilling.description);
  });
});
