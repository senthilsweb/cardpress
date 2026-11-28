import { useCallback, useEffect, useState } from "react";
import { CircleAlert, KeyRound, Loader2, MoreHorizontal, Plus, Search, UserCheck, UserX } from "lucide-react";
import { attempt } from "@/components/settings/form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Pane } from "@/components/ui/pane";
import { HeaderActions } from "@/components/ui/panel-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUnsaved } from "@/components/settings/guard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { PASSWORD_MIN, ROLES, roleLabel, useSession, type User } from "@/lib/session";

const EMPTY = { firstName: "", lastName: "", email: "", password: "", role: "editor" };
const roleOptions = ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>);
const message = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

/** People and roles. Administrators only; the server refuses anyone else. */
export function UsersSettings() {
  const { user: me, passwordMin = PASSWORD_MIN } = useSession();
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [pwFor, setPwFor] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [roles, setRoles] = useState<Record<string, string>>({}); // roles chosen and not yet saved
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [discard, setDiscard] = useState(false); // closing would lose what was typed
  const [find, setFind] = useState("");

  const load = useCallback(() => api.users().then(setUsers).catch((e) => setError(message(e))), []);
  useEffect(() => { void load(); }, [load]);
  const typed = !!(form.firstName || form.lastName || form.email || form.password);
  useUnsaved((adding && typed) || !!pw || Object.keys(roles).length > 0);

  const act = async (key: string, fn: () => Promise<unknown>, done: string, failed: string) => {
    setBusy(key); setError(null);
    const why = await attempt(fn, done, failed);
    if (why) setError(why); else await load();
    setBusy(null);
  };
  const dropRole = (id: string) => setRoles((r) => { const { [id]: _gone, ...rest } = r; return rest; });

  const openForm = () => { setError(null); setForm(EMPTY); setDiscard(false); setAdding(true); };
  /** Esc, the cross or a press outside: asks first when something was typed. */
  const closeForm = () => { if (typed && !discard) setDiscard(true); else { setAdding(false); setForm(EMPTY); setDiscard(false); } };
  const add = () => act("add", async () => { await api.addUser(form); setForm(EMPTY); setAdding(false); }, "User added", "User not added");

  const wanted = find.trim().toLowerCase();
  const shown = users?.filter((u) => `${u.fullName} ${u.email}`.toLowerCase().includes(wanted));
  const forPw = users?.find((u) => u.id === pwFor);
  const closePw = () => { setPwFor(null); setPw(""); setError(null); };

  return (
    <Pane>
      <HeaderActions><Button size="sm" variant="gold" onClick={openForm}><Plus /> Add user</Button></HeaderActions>
      <div className="space-y-4">
        {error && !adding && !pwFor && <Alert variant="destructive"><CircleAlert aria-hidden /><AlertDescription>{error}</AlertDescription></Alert>}
        <Dialog open={adding} onOpenChange={(o) => { if (!o) closeForm(); }}>
          <DialogContent className="max-w-md">
            <form className="flex min-h-0 flex-col" onSubmit={(e) => { e.preventDefault(); void add(); }}>
              <DialogHeader>
                <DialogTitle>Add user</DialogTitle>
                <DialogDescription>Give them the password yourself; they can change it later.</DialogDescription>
              </DialogHeader>
              <div className="min-h-0 space-y-3 overflow-y-auto px-5 py-4">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1"><Label htmlFor="nu-first">First name</Label><Input id="nu-first" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required /></div>
                  <div className="space-y-1"><Label htmlFor="nu-last">Last name</Label><Input id="nu-last" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required /></div>
                </div>
                <div className="space-y-1"><Label htmlFor="nu-email">Email</Label><Input id="nu-email" type="email" autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
                <div className="space-y-1"><Label htmlFor="nu-pw">Password</Label><Input id="nu-pw" type="text" autoComplete="off" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={`At least ${passwordMin} characters`} required /></div>
                <div className="space-y-1">
                  <Label htmlFor="nu-role">Role</Label>
                  <Select value={form.role} onValueChange={(role) => setForm({ ...form, role })}>
                    <SelectTrigger id="nu-role"><SelectValue /></SelectTrigger>
                    <SelectContent>{roleOptions}</SelectContent>
                  </Select>
                </div>
                {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
              </div>
              <DialogFooter>
                {discard && <p role="alert" className="mr-auto text-xs text-destructive">Discard what you typed?</p>}
                <Button type="button" size="sm" variant={discard ? "destructive" : "cancel"} onClick={closeForm}>{discard ? "Discard" : "Cancel"}</Button>
                {discard
                  ? <Button type="button" size="sm" variant="cancel" onClick={() => setDiscard(false)}>Keep editing</Button>
                  : <Button type="submit" size="sm" variant="gold" disabled={busy === "add" || form.password.length < passwordMin}>{busy === "add" && <Loader2 className="animate-spin" />} Add user</Button>}
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Search people" placeholder="Search by name or email" className="pl-8" value={find} onChange={(e) => setFind(e.target.value)} />
          </div>
          <p className="text-xs text-muted-foreground">{users ? `${users.length} ${users.length === 1 ? "person" : "people"}` : ""}</p>
        </div>
        {!shown ? <p className="text-sm text-muted-foreground">Loading…</p> : !shown.length ? <p className="text-sm text-muted-foreground">Nobody matches.</p> : (
          <Table aria-label="Users">
            <TableHeader>
              <TableRow className="hover:bg-transparent"><TableHead>Name</TableHead><TableHead className="w-44 max-sm:w-28">Role</TableHead><TableHead className="w-28 max-sm:hidden">Status</TableHead><TableHead className="w-12"><span className="sr-only">Actions</span></TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((u) => {
                const self = u.id === me?.id;
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span aria-hidden className="grid max-sm:hidden h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold uppercase text-brand">{u.fullName.slice(0, 1)}</span>
                        <div className="min-w-0 max-sm:max-w-36">
                          <p className="truncate font-medium">{u.fullName}{self && <span className="ml-1.5 text-xs font-normal text-muted-foreground">you</span>}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}{u.phone ? ` · ${u.phone}` : ""}</p>
                          {u.status === "disabled" && <p className="text-xs text-destructive sm:hidden">Disabled</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1.5">
                        <Select value={roles[u.id] ?? u.roles[0] ?? "editor"} disabled={busy === u.id} onValueChange={(role) => (role === (u.roles[0] ?? "editor") ? dropRole(u.id) : setRoles((r) => ({ ...r, [u.id]: role })))}>
                          <SelectTrigger aria-label={`Role of ${u.fullName}`} title={roleLabel(u)} className="h-8 w-40 text-xs max-sm:w-28"><SelectValue /></SelectTrigger>
                          <SelectContent>{roleOptions}</SelectContent>
                        </Select>
                        {roles[u.id] && (
                          <div role="group" aria-label={`Save the role of ${u.fullName}`} className="flex gap-1.5">
                            <Button size="sm" variant="cancel" disabled={busy === u.id} onClick={() => dropRole(u.id)}>Cancel</Button>
                            <Button size="sm" variant="brand" disabled={busy === u.id} onClick={() => void act(u.id, async () => { await api.updateUser(u.id, { role: roles[u.id] }); dropRole(u.id); }, "Role saved", "Role not saved")}>{busy === u.id && <Loader2 className="animate-spin" />} Save</Button>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-sm:hidden"><Badge variant={u.status === "active" ? "brand" : "outline"}>{u.status === "active" ? "Active" : "Disabled"}</Badge></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button size="icon-sm" variant="ghost" aria-label={`Actions for ${u.fullName}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => { setPw(""); setPwFor(u.id); }}><KeyRound /> New password</DropdownMenuItem>
                          {!self && (u.status === "active"
                            ? <DropdownMenuItem onSelect={() => void act(u.id, () => api.updateUser(u.id, { status: "disabled" }), "Disabled", "Not disabled")}><UserX /> Disable</DropdownMenuItem>
                            : <DropdownMenuItem onSelect={() => void act(u.id, () => api.updateUser(u.id, { status: "active" }), "Enabled", "Not enabled")}><UserCheck /> Enable</DropdownMenuItem>)}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        <Dialog open={!!forPw} onOpenChange={(o) => { if (!o) closePw(); }}>
          <DialogContent className="max-w-md">
            <form className="flex min-h-0 flex-col" onSubmit={(e) => { e.preventDefault(); const id = pwFor!; void act(id, async () => { await api.setUserPassword(id, pw); setPwFor(null); setPw(""); }, "Password saved", "Password not saved"); }}>
              <DialogHeader>
                <DialogTitle>New password for {forPw?.fullName}</DialogTitle>
                <DialogDescription>Setting a password signs that person out everywhere.</DialogDescription>
              </DialogHeader>
              <div className="space-y-1.5 px-5 py-4">
                <Label htmlFor="pw-new">New password</Label>
                <Input id="pw-new" autoFocus autoComplete="off" value={pw} onChange={(e) => setPw(e.target.value)} placeholder={`At least ${passwordMin} characters`} />
                {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
              </div>
              <DialogFooter>
                <Button type="button" size="sm" variant="cancel" onClick={closePw}>Cancel</Button>
                <Button type="submit" size="sm" variant="brand" disabled={pw.length < passwordMin || busy === pwFor}>Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Pane>
  );
}
