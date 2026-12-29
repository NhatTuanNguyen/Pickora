import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound(){return <main id="main" className="mx-auto grid min-h-[55vh] max-w-lg place-content-center gap-4 px-4 text-center"><span className="text-6xl font-extrabold text-accent">404</span><h1 className="text-3xl font-bold">Không tìm thấy trang.</h1><p className="text-subtle">Bài viết hoặc sản phẩm có thể đã được ẩn.</p><Button variant="accent" asChild><Link href="/">Về trang chủ</Link></Button></main>}
