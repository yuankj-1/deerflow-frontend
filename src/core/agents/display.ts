import {
  BookOpen,
  ClipboardCheck,
  ClipboardEdit,
  Shield,
  TrendingUp,
} from "lucide-react";
import type { ComponentType } from "react";

export const AGENT_DISPLAY_NAMES: Record<string, string> = {
  "hazard-agent-v1": "隐患知识助手",
  "hazard-input-agent-v1": "隐患上报录入助手",
  "hazard-rectifier-agent-v1": "隐患整改录入助手",
  "hazard-summary-agent-v1": "隐患统计分析助手",
  "hazard-admin": "后台管理员",
};

export const AGENT_ICONS: Record<
  string,
  ComponentType<{ className?: string }>
> = {
  "hazard-agent-v1": BookOpen,
  "hazard-input-agent-v1": ClipboardEdit,
  "hazard-rectifier-agent-v1": ClipboardCheck,
  "hazard-summary-agent-v1": TrendingUp,
  "hazard-admin": Shield,
};

export function getAgentDisplayName(name: string): string {
  return AGENT_DISPLAY_NAMES[name] ?? name;
}

export function getAgentIcon(
  name: string,
): ComponentType<{ className?: string }> {
  return AGENT_ICONS[name] ?? Shield;
}

export const AGENT_COLORS: Record<
  string,
  { color: string; subtle: string }
> = {
  "hazard-agent-v1": {
    color: "agent-knowledge",
    subtle: "agent-knowledge-subtle",
  },
  "hazard-input-agent-v1": {
    color: "agent-input",
    subtle: "agent-input-subtle",
  },
  "hazard-rectifier-agent-v1": {
    color: "agent-rectifier",
    subtle: "agent-rectifier-subtle",
  },
  "hazard-summary-agent-v1": {
    color: "agent-summary",
    subtle: "agent-summary-subtle",
  },
  "hazard-admin": {
    color: "agent-admin",
    subtle: "agent-admin-subtle",
  },
};

const DEFAULT_COLOR = {
  color: "agent-knowledge",
  subtle: "agent-knowledge-subtle",
};

export function getAgentColor(
  name: string,
): { color: string; subtle: string } {
  return AGENT_COLORS[name] ?? DEFAULT_COLOR;
}
