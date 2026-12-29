"use client";

import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { BookOpen, CheckCircle2, ChevronRight, LoaderCircle, Package, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { normalizeVietnamese } from "@/lib/catalog-types";
import { setPublished } from "@/app/admin/actions";

export type ContentTab = "products" | "articles";
export type ContentRow = {
  id: string;
  name: string;
  category: string;
  published: boolean;
  updatedAt: string;
  verified?: boolean;
  affiliate?: boolean;
  photo?: boolean;
};

type Filter = "all" | "published" | "draft" | "no-source" | "no-affiliate" | "no-photo";
type View = { query: string; filter: Filter };
const emptyView: View = { query: "", filter: "all" };
const filters: { value: Filter; label: string; productsOnly?: boolean }[] = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "published", label: "Đã xuất bản" },
  { value: "draft", label: "Bản nháp" },
  { value: "no-source", label: "Chưa có nguồn", productsOnly: true },
  { value: "no-affiliate", label: "Chưa có affiliate", productsOnly: true },
  { value: "no-photo", label: "Chưa có ảnh thật", productsOnly: true },
];
function matchesFilter(row: ContentRow, filter: Filter) {
  switch (filter) {
    case "published": return row.published;
    case "draft": return !row.published;
    case "no-source": return !row.verified;
    case "no-affiliate": return !row.affiliate;
    case "no-photo": return !row.photo;
    default: return true;
  }
}
function PublishButton({ published }: { published: boolean }) {
  const { pending } = useFormStatus();
  return <Button type="submit" variant="ghost" size="sm" className="min-h-11" disabled={pending}>
    {pending ? <><LoaderCircle size={14} className="animate-spin" />Đang lưu</> : published ? "Ẩn" : "Xuất bản"}
  </Button>;
}
export function CatalogWorkspace({ products, articles, initialTab }: {
  products: ContentRow[]; articles: ContentRow[]; initialTab: ContentTab;
}) {
  const [tab, setTab] = useState<ContentTab>(initialTab);
  const [views, setViews] = useState<Record<ContentTab, View>>({ products: emptyView, articles: emptyView });
  const view = views[tab];
  const rows = tab === "products" ? products : articles;
  const visible = useMemo(() => {
    const words = normalizeVietnamese(view.query).split(/\s+/).filter(Boolean);
    return rows.filter(row => matchesFilter(row, view.filter) &&
      words.every(word => normalizeVietnamese([row.name, row.category, row.id].join(" ")).includes(word)));
  }, [rows, view]);
  const updateView = (patch: Partial<View>) => setViews(old => ({...old, [tab]: {...old[tab], ...patch}}));
  function selectTab(next: ContentTab) {
    setTab(next);
    // Native history updates the URL without navigating or fetching another server payload.
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url);
  }
  return <>
    <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:gap-3 md:grid-cols-4">
      {[
        { label: "Sản phẩm xuất bản", count: products.filter(p => p.published).length, total: products.length },
        { label: "Bài viết xuất bản", count: articles.filter(a => a.published).length, total: articles.length },
        { label: "Có nguồn đối chiếu", count: products.filter(p => p.verified).length, total: products.length },
        { label: "Có link affiliate", count: products.filter(p => p.affiliate).length, total: products.length },
      ].map(stat => <div key={stat.label} className="rounded-2xl border border-line bg-white p-3 sm:p-4">
        <p className="text-xs font-medium text-subtle sm:text-sm">{stat.label}</p>
        <p className="mt-1 text-2xl font-bold sm:text-3xl">{stat.count}<span className="ml-1 text-base font-medium text-subtle">/{stat.total}</span></p>
      </div>)}
    </div>
    <section aria-labelledby="workspace-title" className="my-4 overflow-hidden sm:my-7 rounded-2xl border border-line bg-white">
      <div className="border-b border-line p-3 sm:p-5">
        <nav aria-label="Loại nội dung" className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1 sm:max-w-sm">
          <Button type="button" variant={tab === "products" ? "outline" : "ghost"} className="min-w-0 gap-1.5 px-1.5" aria-pressed={tab === "products"} onClick={() => selectTab("products")}>
            <Package size={17} className="shrink-0" /> Sản phẩm <span className="text-xs text-subtle">{products.length}</span>
          </Button>
          <Button type="button" variant={tab === "articles" ? "outline" : "ghost"} className="min-w-0 gap-1.5 px-1.5" aria-pressed={tab === "articles"} onClick={() => selectTab("articles")}>
            <BookOpen size={17} className="shrink-0" /> Bài viết <span className="text-xs text-subtle">{articles.length}</span>
          </Button>
        </nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:mt-5 sm:gap-3">
          <h2 id="workspace-title" className="text-lg font-bold sm:text-xl">{tab === "products" ? "Danh sách sản phẩm" : "Danh sách bài viết"}</h2>
          <Button variant="accent" size="sm" className="min-h-11" asChild><Link prefetch={false} href={tab === "products" ? "/admin/san-pham/new" : "/admin/bai-viet/new"}><Plus size={17} />{tab === "products" ? "Tạo sản phẩm" : "Tạo bài viết"}</Link></Button>
        </div>
        <div className="mt-3 grid gap-2 sm:mt-4 sm:gap-3 sm:grid-cols-[1fr_minmax(12rem,auto)]">
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-3 top-3.5 text-subtle" size={17} />
            <Input className="pl-9" type="search" aria-label="Tìm nội dung" placeholder="Tìm tên, danh mục, slug…" value={view.query} onChange={e => updateView({ query: e.target.value })} />
          </div>
          <select className="min-h-11 min-w-0 rounded-xl border border-line bg-white px-3 py-2.5 text-sm" aria-label="Lọc trạng thái nội dung" value={view.filter} onChange={e => updateView({ filter: e.target.value as Filter })}>
            {filters.filter(f => !f.productsOnly || tab === "products").map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p role="status" className="text-xs text-subtle">{visible.length}/{rows.length} kết quả</p>
          {(view.query || view.filter !== "all") && <button type="button" className="text-xs font-semibold text-accent underline underline-offset-2" onClick={() => updateView(emptyView)}>Xóa bộ lọc</button>}
        </div>
      </div>
      {visible.length ? <ul className="divide-y divide-line">
        {visible.map(row => <li key={row.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-[1_1_15rem]">
            <p className="break-words font-semibold text-ink">{row.name}</p>
            <p className="mt-0.5 break-words text-xs text-subtle">{row.category} · {row.id}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className={row.published ? "rounded-full bg-green-50 px-2 py-1 text-green-800" : "rounded-full bg-muted px-2 py-1 text-subtle"}>{row.published ? "Đang hiện" : "Bản nháp"}</span>
              {tab === "products" && <>
                <span className={row.verified ? "inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-blue-900" : "rounded-full bg-amber-50 px-2 py-1 text-amber-900"}>{row.verified && <CheckCircle2 size={12} />}{row.verified ? "Có nguồn" : "Chưa có nguồn"}</span>
                <span className="rounded-full bg-muted px-2 py-1 text-subtle">{row.affiliate ? "Có link affiliate" : "Chưa có link affiliate"}</span>
                <span className="rounded-full bg-muted px-2 py-1 text-subtle">{row.photo ? "Ảnh sản phẩm" : "Ảnh minh họa"}</span>
              </>}
            </div>
          </div>
          <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" className="min-h-11" asChild><Link prefetch={false} href={"/admin/xem-truoc/"+tab+"/"+row.id}>Xem trước</Link></Button>
            <Button variant="outline" size="sm" className="min-h-11" asChild><Link prefetch={false} href={(tab === "products" ? "/admin/san-pham/" : "/admin/bai-viet/") + row.id}>Chỉnh sửa <ChevronRight size={13} /></Link></Button>
            <form action={setPublished.bind(null, tab, row.id, !row.published, row.updatedAt)}><PublishButton published={row.published} /></form>
          </div>
        </li>)}
      </ul> : <div className="px-4 py-12 text-center">
        <Package className="mx-auto mb-3 text-subtle" size={28} />
        <p className="font-semibold">{rows.length ? "Không tìm thấy nội dung phù hợp." : "Chưa có nội dung."}</p>
        <p className="mt-1 text-sm text-subtle">{rows.length ? "Thử từ khóa hoặc bộ lọc khác." : "Bắt đầu bằng nút tạo nội dung ở trên."}</p>
      </div>}
    </section>
  </>;
}
