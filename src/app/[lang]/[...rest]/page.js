// أي رابط غير معروف => صفحة 404
import { notFound } from "next/navigation";

export default function CatchAll() {
  notFound();
}
