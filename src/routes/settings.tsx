import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/lib/store";
import { toast } from "sonner";
import { useRef } from "react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Sahil Road Lines" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [settings, setSettings] = useSettings();
  const fileRef = useRef<HTMLInputElement>(null);
  const c = settings.company;
  const setCompany = (patch: Partial<typeof c>) =>
    setSettings({ ...settings, company: { ...c, ...patch } });

  const onLogo = (f: File | null) => {
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setCompany({ logo: String(reader.result || "") });
    reader.readAsDataURL(f);
  };

  const reset = () => {
    if (confirm("Reset all data to seed defaults? This clears your dispatches and edits.")) {
      ["srl_dispatches", "srl_trucks", "srl_drivers", "srl_consignors", "srl_consignees", "srl_settings"].forEach((k) => localStorage.removeItem(k));
      toast.success("Data reset. Reloading…");
      setTimeout(() => location.reload(), 600);
    }
  };
  return (
    <AppShell title="Settings" breadcrumb={["Home", "Settings"]}>
      <div className="mx-auto grid max-w-3xl gap-5">
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Company Details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs uppercase text-muted-foreground">Company Name</Label>
              <Input value={c.name} onChange={(e) => setCompany({ name: e.target.value })} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs uppercase text-muted-foreground">Address</Label>
              <Textarea rows={2} value={c.address} onChange={(e) => setCompany({ address: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground">Phone</Label>
              <Input value={c.phone} onChange={(e) => setCompany({ phone: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs uppercase text-muted-foreground">GST Number</Label>
              <Input value={c.gst} onChange={(e) => setCompany({ gst: e.target.value })} />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-xs uppercase text-muted-foreground">Logo</Label>
              <div className="flex items-center gap-3">
                {c.logo ? (
                  <img src={c.logo} alt="logo" className="h-14 w-14 rounded border object-contain bg-white" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded border bg-muted text-xs text-muted-foreground">No logo</div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onLogo(e.target.files?.[0] || null)} />
                <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>Upload Logo</Button>
                {c.logo && <Button variant="ghost" size="sm" onClick={() => setCompany({ logo: "" })}>Remove</Button>}
              </div>
              <p className="text-xs text-muted-foreground">Used on printed memo, PDF and image exports.</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Appearance</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Dark Mode</Label>
              <p className="text-xs text-muted-foreground">Switch between light and dark themes.</p>
            </div>
            <Switch checked={settings.darkMode} onCheckedChange={(v) => setSettings({ ...settings, darkMode: v })} />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Permissions</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Administrator Mode</Label>
              <p className="text-xs text-muted-foreground">Admins may unlock advance-locked fields for corrections.</p>
            </div>
            <Switch checked={settings.isAdmin} onCheckedChange={(v) => setSettings({ ...settings, isAdmin: v })} />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Data</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Reset to sample data</Label>
              <p className="text-xs text-muted-foreground">Clears all dispatches, trucks, drivers, parties, and company details.</p>
            </div>
            <Button variant="destructive" onClick={reset}>Reset Data</Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
