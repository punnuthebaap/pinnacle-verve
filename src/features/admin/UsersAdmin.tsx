"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { api, problemMessage, type Schemas } from "@/lib/api/client";
import { PageTitle } from "./AdminShell";
import { can, useAdmin, type AdminUser } from "./session";
import { Modal } from "./ui";

const ROLES: { value: Schemas["AdminRole"]; label: string }[] = [
  { value: "owner", label: "Owner — everything" },
  { value: "catalog", label: "Catalogue manager" },
  { value: "orders", label: "Orders manager" },
  { value: "content", label: "Content editor" },
];

const dateFmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export function UsersAdmin() {
  const { me } = useAdmin();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [resetting, setResetting] = useState<AdminUser | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await api.GET("/admin/users");
    if (data) setUsers(data.items);
    if (error) setMessage({ kind: "error", text: problemMessage(error) });
  }, []);

  useEffect(() => {
    let cancelled = false;
    api.GET("/admin/users").then(({ data, error }) => {
      if (cancelled) return;
      if (data) setUsers(data.items);
      if (error) setMessage({ kind: "error", text: problemMessage(error) });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!can(me.role, "users")) return <PageTitle title="Users" description="Only owners can manage admin accounts." />;

  async function update(id: string, body: Schemas["UpdateAdminRequest"], ok: string) {
    const { error } = await api.PATCH("/admin/users/{id}", { params: { path: { id } }, body });
    setMessage(error ? { kind: "error", text: problemMessage(error) } : { kind: "ok", text: ok });
    await load();
  }

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const { error } = await api.POST("/admin/users", {
      body: {
        email: String(fd.get("email")),
        name: String(fd.get("name")),
        role: String(fd.get("role")) as Schemas["AdminRole"],
        password: String(fd.get("password")),
      },
    });
    if (error) {
      setMessage({ kind: "error", text: problemMessage(error) });
      return;
    }
    form.reset();
    setMessage({ kind: "ok", text: "Account created. Share the temporary password securely and ask them to change it." });
    await load();
  }

  return (
    <>
      <PageTitle title="Users" description="Staff accounts and roles. Disabling an account or resetting its password signs it out everywhere." />
      {message && (
        <p
          role={message.kind === "error" ? "alert" : "status"}
          className={`mb-6 p-3 text-sm ${message.kind === "error" ? "bg-danger/10 text-danger" : "bg-success/10 text-success"}`}
        >
          {message.text}
        </p>
      )}
      <div className="rounded-card shadow-card overflow-x-auto bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand label-caps text-muted">
            <tr>
              <th scope="col" className="p-3">
                Name
              </th>
              <th scope="col" className="p-3">
                Email
              </th>
              <th scope="col" className="p-3">
                Role
              </th>
              <th scope="col" className="p-3">
                Last sign-in
              </th>
              <th scope="col" className="p-3">
                Status
              </th>
              <th scope="col" className="p-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">
                  <label className="sr-only" htmlFor={`role-${u.id}`}>
                    Role for {u.email}
                  </label>
                  <select
                    id={`role-${u.id}`}
                    value={u.role}
                    onChange={(e) => update(u.id, { role: e.target.value as Schemas["AdminRole"] }, `Role updated for ${u.email}.`)}
                    className="bg-sand min-h-[2.25rem] px-2"
                  >
                    {ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="text-muted p-3">{u.lastLoginAt ? dateFmt.format(new Date(u.lastLoginAt)) : "Never"}</td>
                <td className="p-3">{u.isActive ? "Active" : <span className="text-danger">Disabled</span>}</td>
                <td className="flex gap-3 p-3">
                  <button
                    type="button"
                    className="text-xs underline underline-offset-4"
                    onClick={() => update(u.id, { isActive: !u.isActive }, `${u.email} ${u.isActive ? "disabled" : "enabled"}.`)}
                  >
                    {u.isActive ? "Disable" : "Enable"}
                    <span className="sr-only"> {u.email}</span>
                  </button>
                  <button type="button" className="text-xs underline underline-offset-4" onClick={() => setResetting(u)}>
                    Reset password<span className="sr-only"> for {u.email}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={create} className="rounded-card shadow-card mt-10 grid max-w-3xl gap-4 bg-white p-6 sm:grid-cols-2" aria-labelledby="new-user-title">
        <h2 id="new-user-title" className="font-display text-h3 sm:col-span-2">
          Add an admin
        </h2>
        <label className="flex flex-col gap-1.5">
          <span className="label-caps text-muted">Name</span>
          <input name="name" required minLength={2} maxLength={120} className="bg-sand h-[2.75rem] px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="label-caps text-muted">Email</span>
          <input name="email" type="email" required className="bg-sand h-[2.75rem] px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="label-caps text-muted">Role</span>
          <select name="role" defaultValue="catalog" className="bg-sand h-[2.75rem] px-3 text-sm">
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="label-caps text-muted">Temporary password</span>
          <input name="password" type="password" required minLength={12} autoComplete="new-password" className="bg-sand h-[2.75rem] px-3 text-sm" />
        </label>
        <Button type="submit" className="w-fit sm:col-span-2">
          Create account
        </Button>
      </form>

      {resetting && (
        <Modal title={`Reset password for ${resetting.name}`} onClose={() => setResetting(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const password = String(new FormData(e.currentTarget).get("password"));
              const u = resetting;
              setResetting(null);
              void update(u.id, { password }, `Password reset for ${u.email}. Share it securely; they're signed out everywhere.`);
            }}
            className="flex flex-col gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="label-caps text-muted">New temporary password</span>
              <input
                name="password"
                type="password"
                required
                minLength={12}
                autoComplete="new-password"
                autoFocus
                className="bg-sand h-[2.75rem] px-3 text-sm"
              />
              <span className="text-2xs text-muted">At least 12 characters. Ask them to change it after signing in.</span>
            </label>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setResetting(null)}>
                Cancel
              </Button>
              <Button type="submit">Reset password</Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
