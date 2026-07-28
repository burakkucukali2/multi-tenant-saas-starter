import type { MetadataPageKey } from "@lib/i18n/metadata-page-keys";
import enMessages from "@/messages/en.json";

type MessagesFile = typeof enMessages;

export type PageMetadataCopy = { title: string; description: string };

export function mergePageMetadataCopy(
  page: MetadataPageKey,
  localized: MessagesFile,
  english: MessagesFile
): PageMetadataCopy {
  const enPage = english.metadata.pages[page];
  const locPage = localized.metadata.pages[page];
  return {
    title: locPage?.title ?? enPage.title,
    description: locPage?.description ?? enPage.description,
  };
}
