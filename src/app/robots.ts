import type { MetadataRoute } from "next";
import { indexing,siteUrl } from "@/lib/config";
export default function robots():MetadataRoute.Robots{return indexing?{rules:[{userAgent:"*",allow:"/",disallow:"/admin"}],sitemap:siteUrl+"/sitemap.xml"}:{rules:{userAgent:"*",disallow:"/"}}}
