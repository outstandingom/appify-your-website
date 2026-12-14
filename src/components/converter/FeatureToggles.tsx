import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Bell, WifiOff, Palette, BarChart3, Cookie,
  DollarSign, Smartphone, Apple,
  ExternalLink, PackageCheck
} from "lucide-react";
import type { BuildConfig } from "./types";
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
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">In-App Browser Features</p>
        <div className="space-y-2">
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
          <ProxySettings config={config} onChange={onChange} />
        </div>
      </div>

      {/* Managed Add-On Services (Contact Us) */}
      <div className="space-y-2.5 pt-2 border-t border-border/40">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Managed Add-On Services (Contact Us)
        </p>

        <div className="p-3 rounded-xl bg-surface-sunken/80 border border-border/60 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-sm font-medium">
              <Bell className="w-4 h-4 text-primary shrink-0" />
              <span>Push Notifications Setup</span>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/40 text-primary">
                ₹4,999
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Requires Firebase setup &amp; a custom bridge between your app and your website/backend server so your app receives push notifications.
            </p>
          </div>
          <a
            href="https://growhaz.com/contact?service=push-notifications"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
          >
            Contact Us
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="p-3 rounded-xl bg-surface-sunken/80 border border-border/60 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-sm font-medium">
              <PackageCheck className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Google Play Store Release</span>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/40 text-amber-600">
                ₹9,999
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Includes Play Store-ready signed AAB, store compliance setup, and publishing support.
            </p>
          </div>
          <a
            href="https://growhaz.com/contact?service=play-store"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium transition-colors"
          >
            Contact Us
            <ExternalLink className="w-3 h-3" />
          </a>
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
