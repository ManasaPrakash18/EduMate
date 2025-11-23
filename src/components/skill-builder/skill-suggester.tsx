'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { suggestSkillsForCareerGoal, type SuggestSkillsForCareerGoalOutput } from '@/ai/flows/suggest-skills-for-career-goal';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb, Wand2, PlusCircle, Link as LinkIcon, BookOpen, Heart } from 'lucide-react';
import { useUser } from '@/hooks/use-user';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { format } from 'date-fns';
import { useSearchParams } from 'next/navigation';

const formSchema = z.object({
  careerGoal: z.string().min(5, { message: 'Please enter a more descriptive career goal.' }),
});

export default function SkillSuggester() {
  const [suggestions, setSuggestions] = useState<SuggestSkillsForCareerGoalOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [careerGoalForRoadmap, setCareerGoalForRoadmap] = useState<string>('');
  const [isViewingSavedRoadmap, setIsViewingSavedRoadmap] = useState(false);
  const [savedRoadmapDate, setSavedRoadmapDate] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, addTask, saveRoadmap } = useUser();
  const searchParams = useSearchParams();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      careerGoal: '',
    },
  });

  useEffect(() => {
    if (user.careerGoal) {
      form.setValue('careerGoal', user.careerGoal);
    }
  }, [user.careerGoal, form]);

  // Auto-load roadmap if viewing from saved roadmaps
  useEffect(() => {
    const savedRoadmapId = searchParams.get('roadmapId');
    if (savedRoadmapId && user.savedRoadmaps) {
      const savedRoadmap = user.savedRoadmaps.find(r => r.id === savedRoadmapId);
      if (savedRoadmap) {
        form.setValue('careerGoal', savedRoadmap.careerGoal);
        setSuggestions(savedRoadmap.roadmap);
        setCareerGoalForRoadmap(savedRoadmap.careerGoal);
        setIsViewingSavedRoadmap(true);
        setSavedRoadmapDate(savedRoadmap.savedAt);
      }
    }
  }, [searchParams, user.savedRoadmaps, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setSuggestions(null);
    setCareerGoalForRoadmap(values.careerGoal);
    setIsViewingSavedRoadmap(false);
    setSavedRoadmapDate(null);
    try {
      const result = await suggestSkillsForCareerGoal({
        userCareerGoal: values.careerGoal,
        currentSkills: ['JavaScript', 'React'],
      });
      setSuggestions(result);
    } catch (error) {
      console.error('Failed to suggest skills:', error);
       toast({
        title: 'Error',
        description: 'Could not generate skill suggestions. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  const handleAddTask = (stepTitle: string, skillName: string) => {
    try {
      addTask({
        title: stepTitle,
        subject: skillName,
        priority: 'Medium',
        category: 'Skill Development',
        type: 'Task',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        reminderMinutes: 15,
      });
      toast({
        title: 'Task Added',
        description: `"${stepTitle}" has been added to your task list.`,
      });
    } catch (error) {
      console.error('Failed to add task:', error);
      toast({
        title: 'Error',
        description: 'Failed to add task. Please try again.',
        variant: 'destructive',
      });
    }
  }

  const handleSaveRoadmap = () => {
    if (!suggestions) return;
    
    try {
      const roadmapId = `roadmap-${Date.now()}`;
      saveRoadmap({
        id: roadmapId,
        careerGoal: careerGoalForRoadmap,
        roadmap: suggestions,
        savedAt: new Date().toISOString(),
      });
      
      toast({
        title: 'Roadmap Favorited!',
        description: `"${careerGoalForRoadmap}" roadmap has been saved to your favorites.`,
      });
    } catch (error) {
      console.error('Failed to save roadmap:', error);
      toast({
        title: 'Error',
        description: 'Failed to save roadmap. Please try again.',
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="space-y-8">
      {!isViewingSavedRoadmap && (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Define Your Goal</CardTitle>
            <CardDescription>What is the career you are aiming for? The more specific, the better.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col sm:flex-row items-start gap-4">
                <FormField
                  control={form.control}
                  name="careerGoal"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel className="sr-only">Career Goal</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Senior AI Engineer at a FAANG company" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={loading || !form.getValues('careerGoal')} className="w-full sm:w-auto">
                  <Wand2 className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  {loading ? 'Generating...' : 'Generate Roadmap'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="space-y-8">
          {[...Array(2)].map((_, i) => (
             <Card key={i}>
                <CardHeader>
                    <Skeleton className="h-8 w-1/4"/>
                    <Skeleton className="h-4 w-1/2"/>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full"/>
                    <Skeleton className="h-10 w-full"/>
                    <Skeleton className="h-10 w-full"/>
                </CardContent>
             </Card>
          ))}
        </div>
      )}

      {suggestions && (
        <div className="space-y-8">
            {isViewingSavedRoadmap && (
              <Card className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950/30 dark:to-pink-950/30 border-red-200 dark:border-red-800">
                <CardContent className="pt-6 pb-6 flex items-start gap-3">
                  <Heart className="w-5 h-5 text-red-500 fill-red-500 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-red-900 dark:text-red-200">Viewing Favorite Roadmap</p>
                    <p className="text-sm text-red-800 dark:text-red-300 mt-1">
                      Saved on {format(new Date(savedRoadmapDate || new Date()), 'MMMM d, yyyy')}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold font-headline">Your Personalized Roadmap</h2>
              {!isViewingSavedRoadmap && (
                <Button onClick={handleSaveRoadmap} variant="outline">
                  <Heart className="w-4 h-4 mr-2"/>
                  Favorite Roadmap
                </Button>
              )}
            </div>
            {suggestions.map((skill, index) => (
                <Card key={index} className="overflow-hidden">
                    <CardHeader>
                        <CardTitle className="font-headline text-xl flex items-center gap-2">
                           <Lightbulb className="w-6 h-6 text-primary"/>
                           {skill.skill}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pl-6">
                        <div className="relative border-l-2 border-primary/20 pl-8 space-y-8">
                            {skill.roadmap.map((step, stepIndex) => (
                                <div key={stepIndex} className="relative group">
                                    <div className="absolute -left-[42px] top-1 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold ring-8 ring-background">
                                        {step.step}
                                    </div>
                                    <div className="p-4 rounded-lg bg-secondary flex justify-between items-center">
                                       <div>
                                            <p className="font-semibold">{step.title}</p>
                                            <p className="text-sm text-muted-foreground">{step.description}</p>
                                       </div>
                                       <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleAddTask(step.title, skill.skill)}>
                                            <PlusCircle className="w-4 h-4 mr-2"/>
                                            Add as Task
                                       </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                         <div className="mt-6">
                            <h4 className="font-semibold flex items-center gap-2 mb-2"><BookOpen className="w-4 h-4"/> Suggested Courses</h4>
                            <div className="space-y-2">
                                {skill.courses.map((course, courseIndex) => (
                                    <Link href={course.url} target="_blank" rel="noopener noreferrer" key={courseIndex} className="flex items-center gap-3 p-3 rounded-md hover:bg-secondary transition-colors">
                                        <LinkIcon className="w-4 h-4 text-muted-foreground"/>
                                        <div>
                                            <p className="font-medium">{course.title}</p>
                                            <p className="text-sm text-muted-foreground">{course.platform}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
      )}
    </div>
  );
}
