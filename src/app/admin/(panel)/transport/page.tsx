import { Plus, Trash2 } from "lucide-react";
import type { TransportRoute } from "@prisma/client";
import { AdminPageTitle } from "@/components/admin/AdminPageTitle";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Field } from "@/components/admin/Field";
import { Flash } from "@/components/admin/Flash";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { card, checkbox, checkboxRow, hint, input, label } from "@/components/admin/styles";
import { listRoutes } from "@/lib/data";
import { deleteRoute, saveRoute } from "@/server/actions/transport";

export const metadata = { title: "Bus Routes" };

type Props = { searchParams: Promise<{ msg?: string }> };

function RouteForm({ route }: { route?: TransportRoute }) {
  const p = route?.id ?? "new-route";
  return (
    <form action={saveRoute} className="space-y-3">
      {route ? <input type="hidden" name="id" value={route.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        <Field idPrefix={p} name="routeNumber" label="Route no." defaultValue={route?.routeNumber ?? ""} placeholder="R1" required />
        <Field idPrefix={p} name="routeName" label="Route name" defaultValue={route?.routeName ?? ""} />
        <Field idPrefix={p} name="busNumber" label="Bus number" defaultValue={route?.busNumber ?? ""} />
      </div>
      <div>
        <label htmlFor={`${p}-villages`} className={label}>
          Villages / areas covered <span className="text-red-700">*</span>
        </label>
        <textarea
          id={`${p}-villages`}
          name="villages"
          rows={2}
          required
          defaultValue={route?.villages ?? ""}
          className={input}
        />
        <p className={hint}>Separate with commas.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          idPrefix={p}
          name="pickupTimes"
          label="Approx. pickup time"
          defaultValue={route?.pickupTimes ?? ""}
          placeholder="7:05 AM - 7:50 AM"
        />
        <Field idPrefix={p} name="sortOrder" label="Display order" type="number" defaultValue={route?.sortOrder ?? 0} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className={checkboxRow}>
          <input type="checkbox" name="hasFemaleAttendant" defaultChecked={route?.hasFemaleAttendant ?? true} className={checkbox} />
          Female attendant on this bus
        </label>
        <label className={checkboxRow}>
          <input type="checkbox" name="isActive" defaultChecked={route?.isActive ?? true} className={checkbox} />
          Show on website
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <SubmitButton>{route ? "Save" : "Add route"}</SubmitButton>
        {route ? (
          <ConfirmButton formAction={deleteRoute} message={`Delete route ${route.routeNumber}?`}>
            <Trash2 aria-hidden="true" className="h-4 w-4" />
            Delete
          </ConfirmButton>
        ) : null}
      </div>
    </form>
  );
}

export default async function TransportPage({ searchParams }: Props) {
  const { msg } = await searchParams;
  const routes = await listRoutes(true);

  return (
    <>
      <AdminPageTitle title="Bus Routes & Villages" intro="The route table parents see on the Facilities page." />
      <Flash msg={msg} />
      <div className="space-y-4">
        <details className={card} open={routes.length === 0}>
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-lg font-bold text-navy">
            <Plus aria-hidden="true" className="h-5 w-5" />
            Add a bus route
          </summary>
          <div className="mt-4">
            <RouteForm />
          </div>
        </details>
        {routes.map((route) => (
          <div key={route.id} className={card}>
            {!route.isActive ? (
              <p className="mb-2 inline-block rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">Hidden</p>
            ) : null}
            <RouteForm route={route} />
          </div>
        ))}
      </div>
    </>
  );
}
