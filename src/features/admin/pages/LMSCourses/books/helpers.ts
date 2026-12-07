import { baseURL } from "../../../../../consts";
import { BookFormValues, CoverFormValues } from "../../../../../lib/schemas/bookSchema";
import { BookItem } from "../../../../../types/book";

export const MAX_COVER_SIZE = 5 * 1024 * 1024;

const ABSOLUTE_URL = /^(https?:|blob:|data:)/;

export const getCoverUrl = (coverImg?: string) => {
  if (!coverImg) return "";
  if (ABSOLUTE_URL.test(coverImg)) return coverImg;
  return `${baseURL}/${coverImg.replace(/^\/+/, "")}`;
};

export const formatDate = (date: string | undefined, language: string) => {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString(
    language.startsWith("ar") ? "ar-EG" : "en-US",
  );
};

export const normalizeBooks = (data: {
  data?: { items?: BookItem[]; pagination?: unknown };
}): BookItem[] => {
  if (Array.isArray(data)) return data;
  const d = data?.data as { items?: BookItem[]; pagination?: unknown };

  if (Array.isArray(d?.items)) return d?.items as BookItem[];
  if (Array.isArray(d?.items)) return d.items as BookItem[];
  return [];
};

export const buildBookFormData = (
  values: BookFormValues,
  cover?: File | null,
  type = "add",
) => {
  let payload;
  if (type !== "add") {
    payload = {
      name: values.name,
      description: values.description,
      type: values.type,
      is_publish: values.is_publish,
      link: values.link,
    };
    return payload
  }
  const fd = new FormData();
  fd.append("name", values.name);
  fd.append("description", values.description);
  fd.append("type", values.type);
  fd.append("is_publish", String(values.is_publish));
  fd.append("link", values.link);
  if (cover) fd.append("coverImg", cover);
  return fd;
};

export const buildCoverFormData = ({ cover, slug }: CoverFormValues) => {
  const fd = new FormData();
  fd.append("slug", slug || "");
  if(cover) fd.append("coverImg", cover);
  return fd;
};
