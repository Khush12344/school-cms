import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { NoticeForm } from "@/components/admin/NoticeForm";
import { card } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Edit notice" };

type Props = { params: Promise<{ id: string }> };

export default async function EditNoticePage({ params }: Props) {
  const [admin, { id }] = await Promise.all([requireAdmin(), params]);
  const notice = await prisma.notice.findFirst({ where: { id, schoolId: admin.schoolId } });
  if (!notice) notFound();

  return (
    <>
      <Link href="/admin/notices" className="mb-3 inline-flex items-center gap-1 font-semibold text-navy hover:underline">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
        Back to notices
      </Link>
      <AdminPageTitle title="Edit notice" />
      <section className={card}>
        <NoticeForm notice={notice} />
      </section>
    </>
  );
}
