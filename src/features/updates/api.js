import { API_BASE_URL } from"@/lib/api";
import { getBlogSlug, getNumericBlogId } from "@/lib/blogSlug";

export async function getUpdates(search, lang, audience) {
 const params = new URLSearchParams();
 if (search) params.append("search", search);
 if (lang) params.append("lang", lang);
 if (audience) params.append("audience", audience);
 
 const query = params.toString() ? `?${params.toString()}` : "";
 const fetchOptions = search
  ? { cache: "no-store" }
  : { next: { revalidate: 120, tags: ["updates"] } };
 const res = await fetch(`${API_BASE_URL}/updates${query}`, fetchOptions);

 if (!res.ok) {
 throw new Error("Failed to fetch updates");
 }

 const data = await res.json();
 return Array.isArray(data) ? data : [];
}

export async function getUpdateById(id, lang, audience) {
 const params = new URLSearchParams();
 if (lang) params.set("lang", lang);
 if (audience) params.set("audience", audience);
 const query = params.toString() ? `?${params.toString()}` : "";
 const res = await fetch(`${API_BASE_URL}/updates/${id}${query}`, {
    next: { revalidate: 120, tags: ["updates"] },
  });

 if (!res.ok) {
 if (res.status === 404) return null;
 throw new Error("Failed to fetch update");
 }

 // The backend might return the article directly or wrapped in { data: ... }
 // Based on current frontend logic, it seems it returns the array and then results.find
 // But usually /updates/:id returns a single object.
 const data = await res.json();
 return data;
}

export async function getUpdateByRouteKey(routeKey, lang, audience) {
 if (!routeKey) return null;

 const id = getNumericBlogId(routeKey);
 if (id) {
  const update = await getUpdateById(id, lang, audience);
  if (update) return update;
 }

 const updates = await getUpdates(undefined, lang, audience);
 return updates.find((update) => getBlogSlug(update) === routeKey) || null;
}
