'use client';
import { useUser } from '@/hooks/use-user';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, Trash2, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function SavedRoadmaps() {
  const { user, removeRoadmap } = useUser();
  const { toast } = useToast();
  const router = useRouter();
  const [roadmapToDelete, setRoadmapToDelete] = useState<string | null>(null);

  const savedRoadmaps = user.savedRoadmaps || [];

  const handleDelete = (roadmapId: string) => {
    removeRoadmap(roadmapId);
    toast({
      title: 'Roadmap Removed',
      description: 'This roadmap has been removed from your favorites.',
    });
    setRoadmapToDelete(null);
  };

  const handleViewRoadmap = (roadmapId: string) => {
    router.push(`/skill-builder?roadmapId=${roadmapId}`);
  };

  if (savedRoadmaps.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
          <h2 className="text-2xl font-bold font-headline">Your Favorite Roadmaps</h2>
        </div>
        <p className="text-muted-foreground">
          Access your previously saved roadmaps anytime. You have {savedRoadmaps.length} favorite{savedRoadmaps.length !== 1 ? 's' : ''}.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {savedRoadmaps.map((roadmap) => (
          <Card key={roadmap.id} className="flex flex-col hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="line-clamp-2 text-base">{roadmap.careerGoal}</CardTitle>
              <CardDescription className="text-xs">
                Saved {format(new Date(roadmap.savedAt), 'MMM d, yyyy')}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 space-y-3">
              <div className="text-sm text-muted-foreground">
                <p className="font-medium">{roadmap.roadmap.length} skill{roadmap.roadmap.length !== 1 ? 's' : ''}</p>
                <ul className="mt-2 space-y-1">
                  {roadmap.roadmap.slice(0, 3).map((skill, idx) => (
                    <li key={idx} className="text-xs truncate">
                      • {skill.skill}
                    </li>
                  ))}
                  {roadmap.roadmap.length > 3 && (
                    <li className="text-xs text-muted-foreground italic">
                      +{roadmap.roadmap.length - 3} more
                    </li>
                  )}
                </ul>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleViewRoadmap(roadmap.id)}
                >
                  <ChevronRight className="w-4 h-4 mr-1" />
                  View
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRoadmapToDelete(roadmap.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!roadmapToDelete} onOpenChange={(open) => !open && setRoadmapToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Favorite Roadmap?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the roadmap from your favorites. You can always regenerate it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => roadmapToDelete && handleDelete(roadmapToDelete)}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Remove
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
