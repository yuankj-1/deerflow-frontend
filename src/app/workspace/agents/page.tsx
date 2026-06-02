"use client";

import { ArrowRight, Factory } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getAgentColor,
  getAgentDisplayName,
  getAgentIcon,
  useAgents,
} from "@/core/agents";
import { useAuth } from "@/core/auth/AuthProvider";
import { BrandFooter } from "@/components/workspace/brand-footer";
import { SettingsMenu } from "@/components/workspace/settings-menu";
import { cn } from "@/lib/utils";

export default function AgentSelectorPage() {
  const { user } = useAuth();
  const { agents, isLoading } = useAgents();
  const router = useRouter();

  return (
    <div className="flex size-full flex-col bg-surface-dimmed">
      {/* Top bar */}
      <header className="flex items-center justify-end border-b border-border/40 px-4 py-2.5 sm:px-6 sm:py-3">
        {user && (
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-industrial-100 text-industrial-600 text-xs font-medium dark:bg-industrial-900/40 dark:text-industrial-400">
              {user.email[0]?.toUpperCase() ?? "U"}
            </div>
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {user.email}
            </span>
          </div>
        )}
        <SettingsMenu />
      </header>

      {/* Portal content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-8 sm:py-12 safe-bottom">
        {/* Brand area */}
        <div className="mb-8 flex flex-col items-center sm:mb-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-industrial-100 dark:bg-industrial-900/30 sm:h-20 sm:w-20">
            <Factory className="h-8 w-8 text-industrial-600 dark:text-industrial-400 sm:h-10 sm:w-10" />
          </div>
          <h1 className="mt-5 px-4 text-center text-xl font-semibold tracking-tight text-foreground sm:mt-6 sm:text-3xl">
            工厂安全隐患全生命周期管理平台
          </h1>
        </div>

        {/* Agent cards */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
            加载中...
          </div>
        ) : (
          <div
            className={cn(
              "grid w-full max-w-5xl gap-3 sm:gap-4",
              "grid-cols-1",
              "[@media(min-width:400px)]:grid-cols-2",
              "lg:grid-cols-3",
              "xl:grid-cols-4",
            )}
          >
            {agents.map((agent, index) => {
              const Icon = getAgentIcon(agent.name);
              const displayName = getAgentDisplayName(agent.name);
              const colors = getAgentColor(agent.name);

              return (
                <motion.div
                  key={agent.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                >
                  <Card
                    className={cn(
                      "group relative flex flex-col overflow-hidden",
                      "border-border/50",
                      "transition-all duration-200",
                      "hover:shadow-[var(--shadow-card-hover)] hover:-translate-y-0.5",
                      "active:scale-[0.98]",
                    )}
                  >
                    {/* Top color bar */}
                    <div
                      className="absolute left-0 right-0 top-0 h-1"
                      style={{
                        backgroundColor: `var(--${colors.color})`,
                      }}
                    />

                    <CardHeader className="pb-3 pt-5">
                      <div className="flex items-start gap-3">
                        {/* Icon container */}
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-12 sm:w-12 sm:rounded-xl"
                          style={{
                            backgroundColor: `var(--${colors.subtle})`,
                            color: `var(--${colors.color})`,
                          }}
                        >
                          <Icon className="h-[1.125rem] w-[1.125rem] sm:h-6 sm:w-6" />
                        </div>
                        <div className="min-w-0 pt-0.5">
                          <CardTitle className="text-xs font-semibold leading-tight sm:text-base">
                            {displayName}
                          </CardTitle>
                          {agent.description && (
                            <CardDescription className="mt-1 line-clamp-2 text-xs leading-relaxed sm:text-sm">
                              {agent.description}
                            </CardDescription>
                          )}
                        </div>
                      </div>
                    </CardHeader>

                    <CardFooter className="mt-auto pb-4 pt-0">
                      <Button
                        size="sm"
                        className="group/btn h-9 w-full rounded-lg font-medium transition-colors duration-200"
                        style={{
                          backgroundColor: `var(--${colors.subtle})`,
                          color: `var(--${colors.color})`,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = `oklch(from var(--${colors.color}) l c h / 0.15)`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = `var(--${colors.subtle})`;
                        }}
                        onClick={() =>
                          router.push(
                            `/workspace/agents/${agent.name}/chats/new`,
                          )
                        }
                      >
                        进入
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      <BrandFooter />
    </div>
  );
}
