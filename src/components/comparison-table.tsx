"use client";
import Link from "next/link";
import { ArrowLeftRight, Check, ChevronDown } from "lucide-react";
import { hasEvidence,comparisonSpecRows,formatCheckedOn,type Product } from "@/lib/catalog-types";

export function ComparisonTable({picks,onProductOpen}:{picks:Product[];onProductOpen?:()=>void}){
 const specRows=comparisonSpecRows(picks);
 return <>
   {new Set(picks.map(p=>p.category)).size>1&&<p className="mt-3 rounded-lg bg-warm px-3 py-2 text-xs text-amber-950">Bạn đang so sánh các danh mục khác nhau. Hãy xem nhu cầu và lưu ý tương thích thay vì kết luận trực tiếp từ các thông số.</p>}
   <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-accent sm:hidden"><ArrowLeftRight size={16} className="shrink-0"/>Vuốt ngang để xem các sản phẩm còn lại.</p>
   <div className="mt-2 overflow-x-auto sm:mt-5 rounded-lg border border-line focus-visible:outline-2 focus-visible:outline-accent" tabIndex={0} role="region" aria-label="Bảng so sánh, cuộn ngang để xem"><table className="w-full table-fixed border-collapse text-left text-sm" style={{minWidth:picks.length===3?750:540}}><colgroup><col style={{width:116}}/>{picks.map(p=><col key={p.id}/>)}</colgroup><thead><tr className="bg-muted">{["Tiêu chí",...picks.map(p=>p.name)].map((s,i)=><th scope="col" key={i} className={"p-3 align-top font-bold "+(i===0?"sticky left-0 z-10 bg-muted":"")}>{s}</th>)}</tr></thead><tbody>
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Ngân sách</th>{picks.map(p=><td key={p.id} className="p-3 align-top">{p.budget}</td>)}</tr>
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Phù hợp</th>{picks.map(p=><td key={p.id} className="p-3 align-top text-subtle">{p.for}</td>)}</tr>
    {!!specRows.length&&<tr><th colSpan={picks.length+1} className="bg-blue-50 px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-accent">Thông số từ hãng</th></tr>}
    {specRows.map(row=><tr key={row.key} className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">{row.label}</th>{row.values.map((value,i)=><td key={picks[i].id} className="p-3 align-top">{value??<span className="text-xs text-subtle">Chưa xác nhận / không áp dụng</span>}</td>)}</tr>)}
    {!!specRows.length&&<tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Ngày đối chiếu</th>{picks.map(p=><td key={p.id} className="p-3 align-top text-subtle">{hasEvidence(p)&&p.evidence?formatCheckedOn(p.evidence.checkedOn):"Chưa có nguồn"}</td>)}</tr>}
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Kiểm tra</th>{picks.map(p=><td key={p.id} className="p-3 align-top"><ul className="space-y-2">{p.checks.map(c=><li key={c} className="flex gap-2"><Check className="shrink-0 text-accent" size={15}/><span>{c}</span></li>)}</ul></td>)}</tr>
    <tr className="border-b border-line"><th scope="row" className="sticky left-0 z-10 bg-white p-3 align-top">Cân nhắc</th>{picks.map(p=><td key={p.id} className="p-3 align-top text-subtle">{p.trade}</td>)}</tr>
    <tr><th scope="row" className="sticky left-0 z-10 bg-white p-3">Chi tiết</th>{picks.map(p=><td key={p.id} className="p-3"><Link onClick={onProductOpen} className="font-bold text-accent underline" href={"/san-pham/"+p.id}>Xem hướng dẫn</Link></td>)}</tr>
   </tbody></table></div><p className="mt-4 flex items-center gap-2 text-xs text-subtle"><ChevronDown size={15}/>Thông số có nguồn từ hãng; ô trống có thể chưa xác nhận hoặc khác loại sản phẩm. Chưa phải kiểm thử thực tế hay giá trực tiếp.</p>
 </>;
}
