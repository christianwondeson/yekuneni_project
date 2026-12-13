import { HeaderActionsProvider } from "@agent-native/toolkit/app-shell";

import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LangProvider } from "@/lib/i18n";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <HeaderActionsProvider>
      <LangProvider>
        <div className="flex min-h-screen w-full flex-col bg-obsidian text-ivory">
          <main className="agent-native-app-main min-w-0 flex-1">
            <Header />
            {children}
            <Footer />
          </main>
          <ChatWidget />
        </div>
      </LangProvider>
    </HeaderActionsProvider>
  );
}
