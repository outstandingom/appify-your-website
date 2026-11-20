import { useRef } from "react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Bell, WifiOff, Palette, BarChart3, Cookie,
  DollarSign, FileArchive, Smartphone, Apple,
  CheckCircle2, FileCode, Upload, X, ShieldCheck, ExternalLink
} from "lucide-react";
import type { BuildConfig, Tier } from "./types";
import { getTier, getCreditCost } from "./types";
import ProxySettings from "./ProxySettings";

interface Props {
  config: BuildConfig;
  onChange: (patch: Partial<BuildConfig>) => void;
}

const tierBadge = (tier: "premium" | "pro") => (
  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${tier === "pro" ? "border-amber-500/40 text-amber-600" : "border-primary/40 text-primary"}`}>
    {tier.toUpperCase()}
  </Badge>
);


const FeatureToggles = ({ config, onChange }: Props) => {
  const currentTier = getTier(config);
  const cost = getCreditCost(currentTier);

  const googleServicesRef = useRef<HTMLInputElement>(null);
  const serviceAccountRef = useRef<HTMLInputElement>(null);

  const handleGoogleServicesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        let detectedPkg = "";
        if (parsed.client && parsed.client[0]?.client_info?.android_client_info?.package_name) {
          detectedPkg = parsed.client[0].client_info.android_client_info.package_name;
        }
        onChange({
          googleServicesJson: text,
          googleServicesFileName: file.name,
          ...(detectedPkg && (!config.packageName || config.packageName.startsWith("com.app."))
            ? { packageName: detectedPkg }
            : {}),
        });
      } catch {
        alert("Invalid google-services.json file. Please ensure it is a valid JSON file from Firebase.");
      }
    };
    reader.readAsText(file);
  };

  const handleServiceAccountUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (!parsed.project_id && !parsed.private_key && !parsed.client_email) {
          alert("The file does not appear to be a valid Firebase Service Account key (missing project_id or private_key).");
          return;
        }
        onChange({
          firebaseServiceAccountJson: text,
          firebaseServiceAccountFileName: file.name,
        });
      } catch {
        alert("Invalid JSON file. Please ensure it is a valid JSON file from Firebase Console.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      {/* Platform selector */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Target Platform</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChange({ platform: "android", buildAab: config.platform === "ios" ? false : config.buildAab })}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
              config.platform === "android"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
            }`}
          >
            <Smartphone className="w-4 h-4" /> Android
          </button>
          <button
            type="button"
            onClick={() => onChange({ platform: "ios", buildAab: false })}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
              config.platform === "ios"
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-surface-sunken text-muted-foreground hover:text-foreground"
            }`}
          >
            <Apple className="w-4 h-4" /> iOS
          </button>
        </div>
        {config.platform === "ios" && (
          <p className="text-[11px] text-muted-foreground leading-relaxed px-1">
            iOS builds produce an <span className="font-medium text-foreground">unsigned .ipa</span> (works in simulators, not directly installable on real iPhones without signing).
          </p>
        )}
      </div>

      {/* Tier indicator */}
      <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-sunken">
        <span className="text-xs font-medium text-muted-foreground">Build tier</span>
        <div className="flex items-center gap-2">
          <Badge className={`text-xs ${currentTier === "pro" ? "bg-amber-500" : currentTier === "premium" ? "bg-primary" : "bg-muted text-muted-foreground"}`}>
            {currentTier.toUpperCase()}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {cost === 0 ? "Free" : `${cost} credits`}
          </span>
        </div>
      </div>

      {/* Theme */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Theme</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" /> Splash Color
            </Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.splashColor}
                onChange={(e) => onChange({ splashColor: e.target.value })}
                className="w-8 h-8 rounded-md border border-border cursor-pointer"
              />
              <Input
                value={config.splashColor}
                onChange={(e) => onChange({ splashColor: e.target.value })}
                className="h-8 text-xs bg-surface-sunken"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" /> Status Bar {tierBadge("premium")}
            </Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={config.statusBarColor}
                onChange={(e) => onChange({ statusBarColor: e.target.value })}
                className="w-8 h-8 rounded-md border border-border cursor-pointer"
              />
              <Input
                value={config.statusBarColor}
                onChange={(e) => onChange({ statusBarColor: e.target.value })}
                className="h-8 text-xs bg-surface-sunken"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Premium features */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Premium Features</p>
        <div className="space-y-2">
          <ToggleRow
            icon={<Bell className="w-4 h-4" />}
            label="Push Notifications"
            badge={tierBadge("premium")}
            checked={config.enablePush}
            onToggle={(v) => onChange({ enablePush: v })}
          />
          {config.enablePush && (
            <div className="ml-8 my-3 space-y-3 p-3.5 rounded-xl bg-surface-sunken/80 border border-border/60">
              <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-primary" />
                  <span>Custom Firebase Push Setup</span>
                </div>
                <a
                  href="https://www.growhaz.in/blog/how-to-setup-firebase-push-notifications-growhaz"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-primary hover:underline flex items-center gap-1 font-medium"
                >
                  <span>Step-by-Step Guide</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Every app gets dedicated, private push notifications. Upload your own Firebase credentials below. 
                <strong className="text-foreground font-semibold"> Important:</strong> Your Package Name must match the Android package name entered in your Firebase Console.
              </p>

              {/* 1. Client google-services.json */}
              <div className="space-y-1.5 pt-1 border-t border-border/40">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium flex items-center gap-1.5 text-foreground">
                    <FileCode className="w-3.5 h-3.5 text-primary" />
                    1. Google Services JSON
                    <span className="text-[10px] text-muted-foreground font-normal">(Android App Client)</span>
                  </Label>
                </div>

                <input
                  ref={googleServicesRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleGoogleServicesUpload}
                />

                {config.googleServicesJson ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                      <span className="font-medium text-foreground truncate">
                        {config.googleServicesFileName || "google-services.json"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChange({ googleServicesJson: "", googleServicesFileName: "" })}
                      className="text-muted-foreground hover:text-destructive p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => googleServicesRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 border border-dashed border-border/80 hover:border-primary/50 hover:bg-primary/5 rounded-lg text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload google-services.json
                  </button>
                )}
              </div>

              {/* 2. Firebase Service Account JSON */}
              <div className="space-y-1.5 pt-1 border-t border-border/40">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium flex items-center gap-1.5 text-foreground">
                    <FileCode className="w-3.5 h-3.5 text-amber-500" />
                    2. Firebase Service Account Key
                    <span className="text-[10px] text-muted-foreground font-normal">(Push Server Admin)</span>
                  </Label>
                </div>

                <input
                  ref={serviceAccountRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleServiceAccountUpload}
                />

                {config.firebaseServiceAccountJson ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="font-medium text-foreground truncate">
                        {config.firebaseServiceAccountFileName || "serviceAccountKey.json"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChange({ firebaseServiceAccountJson: "", firebaseServiceAccountFileName: "" })}
                      className="text-muted-foreground hover:text-destructive p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => serviceAccountRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-2 px-3 border border-dashed border-border/80 hover:border-amber-500/50 hover:bg-amber-500/5 rounded-lg text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload Firebase Service Account JSON
                  </button>
                )}
              </div>
            </div>
          )}
          <ToggleRow
            icon={<WifiOff className="w-4 h-4" />}
            label="Offline Fallback"
            badge={tierBadge("premium")}
            checked={config.enableOffline}
            onToggle={(v) => onChange({ enableOffline: v })}
          />
          {config.enableOffline && (
            <Input
              placeholder="Offline message..."
              value={config.offlineMessage}
              onChange={(e) => onChange({ offlineMessage: e.target.value })}
              className="h-8 text-xs bg-surface-sunken ml-8"
            />
          )}
          <ToggleRow
            icon={<BarChart3 className="w-4 h-4" />}
            label="Analytics"
            badge={tierBadge("premium")}
            checked={config.enableAnalytics}
            onToggle={(v) => onChange({ enableAnalytics: v })}
          />
          <ToggleRow
            icon={<Cookie className="w-4 h-4" />}
            label="Login Support (Cookies)"
            checked={config.enableCookies}
            onToggle={(v) => onChange({ enableCookies: v })}
          />
        </div>
      </div>

      {/* Pro features */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Pro Features</p>
        <div className="space-y-2">
          <ToggleRow
            icon={<DollarSign className="w-4 h-4" />}
            label="AdMob Integration"
            badge={tierBadge("pro")}
            checked={config.enableAdmob}
            onToggle={(v) => onChange({ enableAdmob: v })}
          />
          {config.enableAdmob && (
            <div className="ml-8 space-y-2">
              <Input
                placeholder="Banner Ad Unit ID (ca-app-pub-xxx)"
                value={config.admobBannerId}
                onChange={(e) => onChange({ admobBannerId: e.target.value })}
                className="h-8 text-xs bg-surface-sunken"
              />
              <Input
                placeholder="Interstitial Ad Unit ID (optional)"
                value={config.admobInterstitialId}
                onChange={(e) => onChange({ admobInterstitialId: e.target.value })}
                className="h-8 text-xs bg-surface-sunken"
              />
            </div>
          )}
          {config.platform === "android" && (
            <ToggleRow
              icon={<FileArchive className="w-4 h-4" />}
              label="Play Store Bundle (AAB)"
              badge={tierBadge("pro")}
              checked={config.buildAab}
              onToggle={(v) => onChange({ buildAab: v })}
            />
          )}
          <ProxySettings config={config} onChange={onChange} />
        </div>
      </div>
    </div>
  );
};

function ToggleRow({
  icon,
  label,
  badge,
  checked,
  onToggle,
}: {
  icon: React.ReactNode;
  label: string;
  badge?: React.ReactNode;
  checked: boolean;
  onToggle: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-sunken/50 transition-colors">
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
        {badge}
      </div>
      <Switch checked={checked} onCheckedChange={onToggle} />
    </div>
  );
}

export default FeatureToggles;
