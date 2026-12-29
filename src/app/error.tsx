"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){return <main id="main" className="mx-auto grid min-h-[55vh] max-w-lg place-content-center gap-4 px-4 text-center"><h1 className="text-3xl font-bold">Không thể tải dữ liệu.</h1><p className="text-subtle">Có lỗi kết nối hoặc dữ liệu chưa sẵn sàng. Vui lòng thử lại.</p><Button variant="accent" onClick={reset}>Thử lại</Button></main>}
