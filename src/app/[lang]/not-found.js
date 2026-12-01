import Link from "next/link";
import { LogoMark } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 text-center">
      <div>
        <LogoMark className="mx-auto h-14 w-14" />
        <h1 className="mt-6 text-3xl font-bold">404 · الصفحة مش موجودة</h1>
        <p className="mt-2 text-muted">Page not found</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/ar" className="btn btn-primary">الرئيسية</Link>
          <Link href="/en" className="btn btn-ghost">Home</Link>
        </div>
      </div>
    </div>
  );
}
