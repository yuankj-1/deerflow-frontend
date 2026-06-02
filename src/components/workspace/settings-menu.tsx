"use client";

import { LogOutIcon, SettingsIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/core/auth/AuthProvider";
import { useI18n } from "@/core/i18n/hooks";
import { useAppTheme, type AppTheme } from "@/core/theme/ThemeContext";

const THEME_LABELS: Record<AppTheme, string> = {
  "industrial-dark": "工业深色",
  "industrial-light": "浅色工业",
};

export function SettingsMenu() {
  const { user, logout } = useAuth();
  const { locale, changeLocale } = useI18n();
  const { appTheme, setAppTheme } = useAppTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="text-muted-foreground hover:text-foreground flex h-7 w-7 items-center justify-center rounded-md transition-colors">
          <SettingsIcon className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>设置</DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
          主题
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={appTheme}
          onValueChange={(v) => setAppTheme(v as AppTheme)}
        >
          {(
            ["industrial-dark", "industrial-light"] as AppTheme[]
          ).map((t) => (
            <DropdownMenuRadioItem key={t} value={t}>
              {THEME_LABELS[t]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
          语言
        </DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(v) => changeLocale(v as "en-US" | "zh-CN")}
        >
          <DropdownMenuRadioItem value="zh-CN">中文</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="en-US">English</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        {user && (
          <DropdownMenuLabel className="text-xs font-normal">
            {user.email}
          </DropdownMenuLabel>
        )}
        <DropdownMenuItem
          variant="destructive"
          onClick={() => logout()}
        >
          <LogOutIcon className="mr-2 h-4 w-4" />
          退出登录
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
