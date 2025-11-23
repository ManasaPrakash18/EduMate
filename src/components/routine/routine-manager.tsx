'use client';
import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import RoutineGenerator from './routine-generator';
import SavedRoutines from './saved-routines';
import RoutineTracker from './routine-tracker';
import type { GenerateRoutineOutput } from '@/ai/flows/generate-weekly-routine';
import { Wand2, History, Target } from 'lucide-react';

export type RoutineWithId = GenerateRoutineOutput & { id: number };

export default function RoutineManager() {
  const [savedRoutines, setSavedRoutines] = useState<RoutineWithId[]>([]);
  const [activeTab, setActiveTab] = useState('generator');

  useEffect(() => {
    try {
      const storedRoutines = localStorage.getItem('savedRoutines');
      if (storedRoutines) {
        setSavedRoutines(JSON.parse(storedRoutines));
      }
    } catch (error) {
      console.error("Failed to parse routines from localStorage", error);
    }
  }, []);

  const updateRoutinesInStorage = (newRoutines: RoutineWithId[]) => {
    setSavedRoutines(newRoutines);
    localStorage.setItem('savedRoutines', JSON.stringify(newRoutines));
  };

  const handleRoutineGenerated = (routine: GenerateRoutineOutput) => {
    const newRoutine: RoutineWithId = { ...routine, id: Date.now() };
    updateRoutinesInStorage([newRoutine, ...savedRoutines]);
    setActiveTab('saved');
  };

  const handleDeleteRoutine = (id: number) => {
    const newRoutines = savedRoutines.filter(r => r.id !== id);
    updateRoutinesInStorage(newRoutines);
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3">
        <TabsTrigger value="generator">
          <Wand2 className="w-4 h-4 mr-2" />
          Generator
        </TabsTrigger>
        <TabsTrigger value="saved">
          <History className="w-4 h-4 mr-2" />
          Saved Routines
        </TabsTrigger>
        <TabsTrigger value="tracker">
          <Target className="w-4 h-4 mr-2" />
          Tracker
        </TabsTrigger>
      </TabsList>
      <TabsContent value="generator">
        <RoutineGenerator onRoutineGenerated={handleRoutineGenerated} />
      </TabsContent>
      <TabsContent value="saved">
        <SavedRoutines routines={savedRoutines} onDeleteRoutine={handleDeleteRoutine} />
      </TabsContent>
      <TabsContent value="tracker">
        <RoutineTracker routines={savedRoutines} />
      </TabsContent>
    </Tabs>
  );
}
