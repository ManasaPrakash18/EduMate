'use client';
import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { aiStudyAssistant, type AiStudyAssistantOutput } from '@/ai/flows/ai-study-assistant';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, User, Bot, Sparkles, ClipboardCopy, Save, AlertCircle, BookOpenCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useUser } from '@/hooks/use-user';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '../ui/label';

const formSchema = z.object({
  message: z.string().min(1),
});

type ChatHistoryItem = {
  role: 'user' | 'model';
  content: string;
};

type Message = {
  isUser: boolean;
  text?: string;
  data?: AiStudyAssistantOutput;
  isLoading?: boolean;
};

type SavedChat = {
  topic: string;
  data: AiStudyAssistantOutput;
  timestamp: string;
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [lastAiReply, setLastAiReply] = useState<AiStudyAssistantOutput | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { user } = useUser();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { message: '' },
  });

  const scrollToBottom = () => {
    setTimeout(() => {
      const scrollableView = document.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollableView) {
        scrollableView.scrollTop = scrollableView.scrollHeight;
      }
    }, 0);
  };
  
  async function onSubmit(values: z.infer<typeof formSchema>) {
    const userMessage: Message = { isUser: true, text: values.message };
    const currentChatHistory = [...chatHistory, { role: 'user' as const, content: values.message }];
    
    setMessages(prev => [...prev, userMessage, { isUser: false, isLoading: true }]);
    form.reset();
    setChatHistory(currentChatHistory);
    scrollToBottom();

    try {
      const result = await aiStudyAssistant({ userQuery: values.message, history: chatHistory });
      const aiMessage: Message = { isUser: false, data: result };
      
      setMessages(prev => [...prev.slice(0, -1), aiMessage]);

      setChatHistory(prevHistory => [
          ...prevHistory,
          { role: 'user', content: values.message },
          { role: 'model', content: JSON.stringify(result) }
      ]);

      setLastAiReply(result);
    } catch (error) {
      console.error('AI assistant error:', error);
      const errorMessage: Message = { isUser: false, text: "Sorry, I couldn't process that. Please try again." };
      setMessages(prev => [...prev.slice(0, -1), errorMessage]);
       toast({
        title: 'Error',
        description: 'Failed to get response from AI assistant.',
        variant: 'destructive',
      });
       setChatHistory(prev => prev.slice(0, -1));
    } finally {
        scrollToBottom();
    }
  }

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    toast({
        title: 'Copied to clipboard!',
        description: `${field} has been copied.`,
    })
  }

  const handleSaveChat = () => {
    if (lastAiReply) {
      setIsSaving(true);
    } else {
        toast({
            title: 'Nothing to save',
            description: 'Generate a response before saving.',
            variant: 'destructive'
        })
    }
  };

  const confirmSaveChat = () => {
    if (!topicName.trim()) {
      toast({
        title: 'Topic name required',
        description: 'Please enter a name for the topic.',
        variant: 'destructive',
      });
      return;
    }

    const savedChat: SavedChat = {
        topic: topicName,
        data: lastAiReply!,
        timestamp: new Date().toISOString()
    };
    
    const existingChats = JSON.parse(localStorage.getItem('savedChats') || '[]') as SavedChat[];
    localStorage.setItem('savedChats', JSON.stringify([savedChat, ...existingChats]));

    toast({
      title: 'Chat Saved!',
      description: `The chat about "${topicName}" has been saved.`,
    });
    
    window.dispatchEvent(new Event('storage'));

    setIsSaving(false);
    setTopicName('');
  };
  
  const userInitials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : '';

  return (
    <>
      <Card className="flex-1 flex flex-col h-full">
        <CardContent className="p-0 flex flex-col flex-1">
          <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            <div className="space-y-6">
              {messages.map((msg, index) => (
                <div key={index} className={cn('flex items-start gap-3', msg.isUser && 'justify-end')}>
                  {!msg.isUser && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className='bg-primary text-primary-foreground'><Bot className="w-5 h-5"/></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn("max-w-md w-full", msg.isUser && 'text-right')}>
                      <div className={cn("p-4 rounded-2xl w-fit", msg.isUser ? 'bg-primary text-primary-foreground ml-auto rounded-br-none' : 'bg-secondary rounded-bl-none')}>
                    {msg.isLoading && <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 animate-spin" /> Thinking...</div>}
                    {msg.text && <p>{msg.text}</p>}
                    {msg.data && (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-bold flex items-center justify-between text-left">Summary <Button size="icon" variant="ghost" className='h-7 w-7' onClick={() => copyToClipboard(msg.data?.summary ?? '', 'Summary')}><ClipboardCopy className="w-4 h-4"/></Button></h4>
                          <p className="text-sm text-left">{msg.data.summary}</p>
                        </div>
                        <div>
                          <h4 className="font-bold flex items-center justify-between text-left">Key Points <Button size="icon" variant="ghost" className='h-7 w-7' onClick={() => copyToClipboard(msg.data?.keyPoints.join('\n') ?? '', 'Key points')}><ClipboardCopy className="w-4 h-4"/></Button></h4>
                          <ul className="list-disc list-inside text-sm space-y-1 mt-1 text-left">
                            {msg.data.keyPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-bold flex items-center justify-between text-left">Example <Button size="icon" variant="ghost" className='h-7 w-7' onClick={() => copyToClipboard(msg.data?.example ?? '', 'Example')}><ClipboardCopy className="w-4 h-4"/></Button></h4>
                          <pre className="bg-background/50 p-2 rounded-md text-sm whitespace-pre-wrap font-code mt-1 text-left"><code>{msg.data.example}</code></pre>
                        </div>
                      </div>
                    )}
                    </div>
                  </div>
                  {msg.isUser && (
                    <Avatar className="w-8 h-8">
                      <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              {messages.length === 0 && (
                  <div className="text-center text-muted-foreground py-16">
                      <Bot className="w-12 h-12 mx-auto mb-4"/>
                      <h2 className="text-lg font-semibold">Start the conversation</h2>
                      <p>Ask me anything about your studies!</p>
                  </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-4 border-t">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2">
                <Button type="button" size="icon" variant="outline" onClick={handleSaveChat} disabled={!lastAiReply}>
                  <Save className="w-4 h-4" />
                </Button>
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input placeholder="e.g., Explain the concept of recursion..." {...field} autoComplete="off"/>
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" size="icon" disabled={form.formState.isSubmitting}>
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>
      
      <Dialog open={isSaving} onOpenChange={setIsSaving}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Chat</DialogTitle>
            <DialogDescription>
              Enter a topic name to save this chat for later reference.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="topic-name" className="text-right">
                Topic Name
              </Label>
              <Input
                id="topic-name"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                className="col-span-3"
                placeholder="e.g., Recursion Explained"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" onClick={confirmSaveChat}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
