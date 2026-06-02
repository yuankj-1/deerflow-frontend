"use client";

import { getAgentColor, getAgentDisplayName, getAgentIcon, type Agent } from "@/core/agents";
import { cn } from "@/lib/utils";

export function AgentWelcome({
  className,
  agent,
  agentName,
}: {
  className?: string;
  agent: Agent | null | undefined;
  agentName: string;
}) {
  const displayName = getAgentDisplayName(agent?.name ?? agentName);
  const description = agent?.description;
  const colors = getAgentColor(agent?.name ?? agentName);
  const Icon = getAgentIcon(agent?.name ?? agentName);

  return (
    <div
      className={cn(
        "mx-auto flex w-full flex-col items-center justify-center gap-2 px-8 py-4 text-center",
        className,
      )}
    >
      <div
        className="flex h-12 w-12 items-center justify-center rounded-full"
        style={{
          backgroundColor: `var(--${colors.subtle})`,
          color: `var(--${colors.color})`,
        }}
      >
        <Icon className="h-6 w-6" />
      </div>
      <div className="text-2xl font-bold">{displayName}</div>
      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
