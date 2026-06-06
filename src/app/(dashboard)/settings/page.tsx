import { requirePermission } from "@/features/permissions/lib/guard";
import { getSettings } from "@/features/settings/data";
import { SettingsForm } from "@/features/settings/components/settings-form";
import { Settings } from "lucide-react";

export default async function SettingsPage() {
  await requirePermission("product:read");
  const settings = await getSettings();

  if (!settings) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Settings className="size-5 text-muted-foreground" />
          <h1 className="text-2xl font-semibold tracking-tight">Site Settings</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          No settings found. Click &quot;Save Changes&quot; to create the default
          configuration.
        </p>
        <SettingsForm
          settings={{
            id: "default",
            siteName: "CommerceFlow",
            logo: "",
            contactEmail: "",
            contactPhone: "",
            address: {},
            socialLinks: [],
            currency: "USD",
            taxRate: "8.00",
            taxIncluded: "excluded",
            aiApiKey: "",
            aiModel: "openai/gpt-4o-mini",
            createdAt: new Date(),
            updatedAt: new Date(),
          }}
        />
      </div>
    );
  }

  return <SettingsForm settings={settings} />;
}
