'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpenCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { type AiStudyAssistantOutput } from '@/ai/flows/ai-study-assistant';
import { useToast } from '@/hooks/use-toast';

type SavedChat = {
  topic: string;
  data: AiStudyAssistantOutput;
  timestamp: string;
};

export default function SavedChats() {
  const [savedChats, setSavedChats] = useState<SavedChat[]>([]);
  const { toast } = useToast();

  const loadChats = () => {
    const chats = JSON.parse(localStorage.getItem('savedChats') || '[]') as SavedChat[];
    setSavedChats(chats);
  };
  
  useEffect(() => {
    loadChats();
    
    // Listen for storage changes from other components
    window.addEventListener('storage', loadChats);
    return () => {
      window.removeEventListener('storage', loadChats);
    };
  }, []);

  const deleteChat = (timestamp: string) => {
    const updatedChats = savedChats.filter(chat => chat.timestamp !== timestamp);
    localStorage.setItem('savedChats', JSON.stringify(updatedChats));
    setSavedChats(updatedChats);
    toast({
        title: 'Chat Deleted',
        description: 'The saved chat has been removed.',
    });
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6"/>
            Saved Chats
        </CardTitle>
        <CardDescription>
          Review your previously saved conversations.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-[calc(100vh-220px)] p-6 pt-0">
          {savedChats.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {savedChats.map((chat) => (
                <AccordionItem value={chat.timestamp} key={chat.timestamp}>
                   <div className='flex items-center'>
                        <AccordionTrigger className='flex-1'>
                            <div>
                                <p className='font-semibold text-left'>{chat.topic}</p>
                                <p className='text-xs text-muted-foreground font-normal text-left'>
                                    Saved {formatDistanceToNow(new Date(chat.timestamp), { addSuffix: true })}
                                </p>
                            </div>
                        </AccordionTrigger>
                        <Button size="icon" variant="ghost" className="w-8 h-8 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => deleteChat(chat.timestamp)}>
                            <Trash2 className='w-4 h-4' />
                        </Button>
                   </div>
                  <AccordionContent className="p-4 bg-background/30 rounded-md mt-1">
                     <div className="space-y-4">
                      <div>
                        <h4 className="font-bold text-left">Summary</h4>
                        <p className="text-sm text-left">{chat.data.summary}</p>
                      </div>
                      <div>
                        <h4 className="font-bold text-left">Key Points</h4>
                        <ul className="list-disc list-inside text-sm space-y-1 mt-1 text-left">
                          {chat.data.keyPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-bold text-left">Example</h4>
                        <pre className="bg-background/50 p-2 rounded-md text-sm whitespace-pre-wrap font-code mt-1 text-left"><code>{chat.data.example}</code></pre>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center text-muted-foreground pt-16">
              <p>No saved chats yet.</p>
              <p className="text-sm">Save a chat from the assistant to see it here.</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
