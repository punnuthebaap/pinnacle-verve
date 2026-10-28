"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { PageTitle } from "./AdminShell";
import { paiseToRupees, rupeesToPaise, slugify } from "./catalog/format";
import { dateTime } from "./orders/labels";
import { can, useAdmin } from "./session";
import { Field, NoticeBar, Panel, Toggle, type Notice } from "./ui";

type Settings = Schemas["StoreSettings"];
type Addon = Schemas["AdminAddon"];

const METHOD_LABEL: Record<Schemas["PaymentMethod"], string> = {
  upi: "UPI",
  card: "Credit & debit cards",
  netbanking: "Net banking",
  emi: "EMI & pay later",
};

export function SettingsAdmin() {
  const { me } = useAdmin();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [addons, setAddons] = useState<Addon[] | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const allowed = can(me.role, "settings");

  useEffect(() => {
    if (!allowed) return;
    let cancelled = false;
    api.GET("/admin/settings").then(({ data }) => !cancelled && data && setSettings(data));
    api.GET("/admin/addons").then(({ data }) => !cancelled && data && setAddons(data.items));
    return () => {
      cancelled = true;
    };
  }, [allowed]);

  if (!allowed) return <PageTitle title="Settings" description="Only owners can change store settings." />;
  const fail = (error: unknown) => setNotice({ kind: "error", text: problemMessage(error) });

  return (
    <>
      <PageTitle
        title="Settings"
        description="Commercial values, contact number and service add-ons. Changes apply to the storefront, open bags and new orders immediately."
      />
      <div className="sticky top-0 z-10">
        <NoticeBar notice={notice} />
      </div>
      <div className="mt-4 flex max-w-4xl flex-col gap-6">
        {settings ? (
          <CommercialForm
            key={settings.updatedAt}
            initial={settings}
            onInvalid={(text) => setNotice({ kind: "error", text })}
            onSave={async (body) => {
              const { data, error } = await api.PUT("/admin/settings", { body });
              if (!data) return fail(error);
              setSettings(data);
              setNotice({ kind: "ok", text: "Settings saved." });
            }}
          />
        ) : (
          <p className="text-muted text-sm">Loading…</p>
        )}
        {addons && (
          <AddonsEditor
            addons={addons}
            onInvalid={(text) => setNotice({ kind: "error", text })}
            onSave={async (code, body, created) => {
              const { data, error } = await api.PUT("/admin/addons/{code}", { params: { path: { code } }, body });
              if (!data) {
                fail(error);
                return false;
              }
              setAddons(data.items);
              setNotice({ kind: "ok", text: created ? `Add-on “${body.name}” created.` : `Add-on “${body.name}” saved.` });
              return true;
            }}
          />
        )}
      </div>
    </>
  );
}

function CommercialForm({
  initial,
  onSave,
  onInvalid,
}: {
  initial: Settings;
  onSave: (b: Schemas["StoreSettingsInput"]) => Promise<void>;
  onInvalid: (text: string) => void;
}) {
  const [threshold, setThreshold] = useState(paiseToRupees(initial.whiteGloveThresholdPaise));
  const [shipping, setShipping] = useState(paiseToRupees(initial.shippingPaise));
  const [gst, setGst] = useState(String(initial.addonGstRateBps / 100));
  const [ttl, setTtl] = useState(String(initial.pendingOrderTtlMinutes));
  const [methods, setMethods] = useState<string[]>(initial.paymentMethods);
  const [whatsapp, setWhatsapp] = useState(initial.whatsappNumber);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const thresholdPaise = rupeesToPaise(threshold);
    const shippingPaise = rupeesToPaise(shipping);
    if (thresholdPaise === null || shippingPaise === null) return onInvalid("Enter amounts in rupees, e.g. 15000 or 499.50.");
    if (methods.length === 0) return onInvalid("Enable at least one payment method.");
    setBusy(true);
    await onSave({
      whiteGloveThresholdPaise: thresholdPaise,
      shippingPaise,
      addonGstRateBps: Math.round(Number(gst) * 100),
      pendingOrderTtlMinutes: Number(ttl),
      whatsappNumber: whatsapp.trim(),
      paymentMethods: initial.supportedPaymentMethods.filter((m) => methods.includes(m)) as Schemas["StoreSettingsInput"]["paymentMethods"],
    });
    setBusy(false);
  }

  return (
    <Panel
      title="Store settings"
      description={
        initial.updatedBy
          ? `Last changed ${dateTime.format(new Date(initial.updatedAt))} by ${initial.updatedBy}.`
          : "Using the initial values from the server configuration."
      }
    >
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Free white-glove delivery from (₹)"
          inputMode="decimal"
          required
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          hint="Bag subtotal at which the complimentary white-glove tier unlocks"
        />
        <Field
          label="Shipping charge per order (₹)"
          inputMode="decimal"
          required
          value={shipping}
          onChange={(e) => setShipping(e.target.value)}
          hint="0 for free shipping"
        />
        <Field
          label="GST included in add-on prices (%)"
          type="number"
          min={0}
          max={40}
          step={0.01}
          required
          value={gst}
          onChange={(e) => setGst(e.target.value)}
          hint="Confirm with your tax adviser (ROADMAP B3)"
        />
        <Field
          label="Hold unpaid orders for (minutes)"
          type="number"
          min={10}
          max={1440}
          step={1}
          required
          value={ttl}
          onChange={(e) => setTtl(e.target.value)}
          hint="Then the order is cancelled and its stock released"
        />
        <fieldset className="flex flex-col gap-1 sm:col-span-2">
          <legend className="label-caps text-muted mb-1">Payment methods at checkout</legend>
          {initial.supportedPaymentMethods.map((m) => (
            <Toggle
              key={m}
              label={METHOD_LABEL[m]}
              checked={methods.includes(m)}
              onChange={(e) => setMethods((list) => (e.target.checked ? [...list, m] : list.filter((x) => x !== m)))}
            />
          ))}
        </fieldset>
        <Field
          label="WhatsApp number"
          type="tel"
          inputMode="tel"
          maxLength={24}
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="+91 80840 47949"
          hint="With country code. Shown on the storefront's WhatsApp buttons; leave empty to hide them."
        />
        <Button type="submit" disabled={busy} className="w-fit sm:col-span-2">
          {busy ? "Saving…" : "Save store settings"}
        </Button>
      </form>
    </Panel>
  );
}

type AddonSave = (code: string, body: Schemas["AdminAddonInput"], created: boolean) => Promise<boolean>;

function AddonsEditor({ addons, onSave, onInvalid }: { addons: Addon[]; onSave: AddonSave; onInvalid: (text: string) => void }) {
  return (
    <Panel
      title="Service add-ons"
      description="Offered on the bag and checkout pages. Codes are permanent; switch an add-on off instead of deleting it. Prices include GST."
    >
      {addons.map((a) => (
        <AddonForm key={`${a.code}-${a.name}-${a.pricePaise}-${a.isActive}-${a.position}`} addon={a} onSave={onSave} onInvalid={onInvalid} />
      ))}
      <AddonForm
        key={`new-${addons.length}`}
        addon={{ code: "", name: "", description: "", pricePaise: 0, isActive: true, position: Math.max(0, ...addons.map((a) => a.position)) + 1 }}
        existing={addons.map((a) => a.code)}
        onSave={onSave}
        onInvalid={onInvalid}
      />
    </Panel>
  );
}

function AddonForm({ addon, existing, onSave, onInvalid }: { addon: Addon; existing?: string[]; onSave: AddonSave; onInvalid: (text: string) => void }) {
  const isNew = existing !== undefined;
  const [v, setV] = useState({ ...addon, price: paiseToRupees(addon.pricePaise), position: String(addon.position) });
  const [busy, setBusy] = useState(false);
  const dirty = isNew
    ? v.name !== ""
    : v.name !== addon.name ||
      v.description !== addon.description ||
      v.price !== paiseToRupees(addon.pricePaise) ||
      v.isActive !== addon.isActive ||
      v.position !== String(addon.position);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const pricePaise = rupeesToPaise(v.price);
    if (pricePaise === null) return onInvalid("Enter the add-on price in rupees, e.g. 499.");
    if (isNew && existing.includes(v.code)) return onInvalid(`The code “${v.code}” is already used by another add-on.`);
    setBusy(true);
    const body = { name: v.name.trim(), description: v.description.trim(), pricePaise, isActive: v.isActive, position: Number(v.position) };
    await onSave(v.code, body, isNew);
    setBusy(false);
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="border-line grid gap-3 border p-4 sm:grid-cols-6">
        <legend className="label-caps text-muted px-1">{isNew ? "New add-on" : addon.code}</legend>
        <Field
          label="Name"
          className="sm:col-span-3"
          required
          minLength={2}
          maxLength={80}
          value={v.name}
          onChange={(e) => setV((s) => ({ ...s, name: e.target.value, code: isNew ? slugify(e.target.value).slice(0, 40) : s.code }))}
        />
        {isNew ? (
          <Field
            label="Code"
            className="sm:col-span-3"
            required
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            maxLength={40}
            value={v.code}
            onChange={(e) => setV((s) => ({ ...s, code: e.target.value }))}
            hint="Permanent identifier, e.g. care-kit"
          />
        ) : (
          <div className="sm:col-span-3" />
        )}
        <Field
          label="Description"
          className="sm:col-span-6"
          maxLength={300}
          value={v.description}
          onChange={(e) => setV((s) => ({ ...s, description: e.target.value }))}
        />
        <Field
          label="Price (₹)"
          className="sm:col-span-2"
          inputMode="decimal"
          required
          value={v.price}
          onChange={(e) => setV((s) => ({ ...s, price: e.target.value }))}
        />
        <Field
          label="Order"
          className="sm:col-span-1"
          type="number"
          min={0}
          max={1000}
          required
          value={v.position}
          onChange={(e) => setV((s) => ({ ...s, position: e.target.value }))}
        />
        <div className="flex items-end sm:col-span-3">
          <Toggle label="Offered to shoppers" checked={v.isActive} onChange={(e) => setV((s) => ({ ...s, isActive: e.target.checked }))} />
        </div>
        <Button type="submit" variant={isNew ? "primary" : "quiet"} disabled={busy || !dirty} className="w-fit sm:col-span-6">
          {isNew ? "Create add-on" : "Save add-on"}
        </Button>
      </fieldset>
    </form>
  );
}
