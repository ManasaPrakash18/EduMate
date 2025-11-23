import type { Metadata } from 'next';
import ChatInterface from '@/components/assistant/chat-interface';
import { Bot, MessagesSquare } from 'lucide-react';
import SavedChats from '@/components/assistant/saved-chats';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const metadata: Metadata = {
  title: 'AI Study Assistant | EduMateAI',
};

export default function AssistantPage() {
  return (
    <div className="h-full flex flex-col">
       <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        <div className="lg:col-span-2 h-full">
          <ChatInterface />
        </div>
        <div className="lg:col-span-1 h-full">
          <SavedChats />
        </div>
      </div>
    </div>
  );
}
