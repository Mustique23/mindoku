import type { ReactNode } from "react";

export function GameCockpitLayout({
  assistantRail,
  afterKeypad,
  boardPane,
  completionPanel,
  desktopKeypad,
}: {
  assistantRail: ReactNode;
  afterKeypad?: ReactNode;
  boardPane: ReactNode;
  completionPanel?: ReactNode;
  desktopKeypad?: ReactNode;
}) {
  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,560px)_minmax(360px,420px)] lg:items-start lg:justify-center xl:grid-cols-[minmax(0,580px)_minmax(390px,440px)]">
      <div className="min-w-0 lg:col-start-1">
        <div className="mx-auto w-full max-w-[600px] lg:mx-0">{boardPane}</div>
      </div>

      <aside className="space-y-3 lg:sticky lg:top-16">
        {assistantRail}

        {desktopKeypad && (
          <div className="hidden rounded-lg border border-border/70 bg-card/80 p-3 shadow-sm backdrop-blur lg:block">
            {desktopKeypad}
          </div>
        )}

        {afterKeypad}

        {completionPanel}
      </aside>
    </section>
  );
}
