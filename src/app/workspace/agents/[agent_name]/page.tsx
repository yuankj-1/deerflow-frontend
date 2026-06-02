"use client";

import { BotIcon, MessageSquareIcon } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAgent } from "@/core/agents";
import { useAuth } from "@/core/auth/AuthProvider";
import { useI18n } from "@/core/i18n/hooks";

export default function AgentDetailPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { user } = useAuth();
  const { agent_name } = useParams<{ agent_name: string }>();
  const { agent, isLoading } = useAgent(agent_name);

  if (isLoading) {
    return (
      <div className="flex size-full flex-col">
        <div className="flex items-center justify-end border-b px-6 py-3">
          {user && (
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium">
                {user.email[0]?.toUpperCase() ?? "U"}
              </div>
              <span className="text-muted-foreground text-sm">{user.email}</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground text-sm">{t.common.loading}</p>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="flex size-full flex-col">
        <div className="flex items-center justify-end border-b px-6 py-3">
          {user && (
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium">
                {user.email[0]?.toUpperCase() ?? "U"}
              </div>
              <span className="text-muted-foreground text-sm">{user.email}</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground text-sm">
            {t.agents.emptyTitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex size-full flex-col">
      {/* Top bar with user info */}
      <div className="flex items-center justify-end border-b px-6 py-3">
        {user && (
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium">
              {user.email[0]?.toUpperCase() ?? "U"}
            </div>
            <span className="text-muted-foreground text-sm">{user.email}</span>
          </div>
        )}
      </div>

      {/* Main content */}
      <div className="flex flex-1 items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <BotIcon className="text-primary h-7 w-7" />
            </div>
            <CardTitle className="text-xl">{agent.name}</CardTitle>
            {agent.model && (
              <Badge variant="secondary" className="mt-1.5 text-xs">
                {agent.model}
              </Badge>
            )}
            {agent.description && (
              <CardDescription className="mt-3 text-sm">
                {agent.description}
              </CardDescription>
            )}
          </CardHeader>

          {(agent.tool_groups?.length ?? agent.skills?.length ?? 0) > 0 && (
            <CardContent className="flex flex-wrap justify-center gap-1.5">
              {agent.tool_groups?.map((group) => (
                <Badge key={`tg:${group}`} variant="outline" className="text-xs">
                  {group}
                </Badge>
              ))}
              {agent.skills?.map((skill) => (
                <Badge key={`sk:${skill}`} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
            </CardContent>
          )}

          <CardFooter className="justify-center">
            <Button
              size="lg"
              onClick={() =>
                router.push(`/workspace/agents/${agent.name}/chats/new`)
              }
            >
              <MessageSquareIcon className="mr-2 h-4 w-4" />
              {t.agents.chat}
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Bottom footer */}
      <div className="border-t py-3 text-center">
        <p className="text-muted-foreground text-xs">
          安全生产隐患管理系统 v1.0 @成都思博智云科技有限公司
        </p>
      </div>
    </div>
  );
}
