import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Exercise, QuestionnaireData } from '../types';
import { Dumbbell, Star, ArrowRight, Moon, Crown, Sparkles } from 'lucide-react';

interface ExerciseListProps {
  profile: QuestionnaireData;
  onSelectExercise: (exercise: Exercise) => void;
  onShowPricing: () => void;
}

export function ExerciseList({ profile, onSelectExercise, onShowPricing }: ExerciseListProps) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExercises();
  }, [profile]);

  const loadExercises = async () => {
    try {
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .order('difficulty', { ascending: true });

      if (error) throw error;

      const filtered = filterExercisesByProfile(data || []);
      setExercises(filtered);
    } catch (error) {
      console.error('Error loading exercises:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterExercisesByProfile = (allExercises: Exercise[]): Exercise[] => {
    return allExercises.filter(exercise => {
      if (profile.fitness_level === 'beginner' && exercise.difficulty === 'advanced') {
        return false;
      }
      if (profile.fitness_level === 'advanced' && exercise.difficulty === 'beginner') {
        return true;
      }
      return true;
    });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-400 bg-green-400/20';
      case 'intermediate': return 'text-yellow-400 bg-yellow-400/20';
      case 'advanced': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Moon className="w-16 h-16 text-[#55A0C2] animate-spin mx-auto mb-4" />
          <p className="text-blue-200 text-lg">Loading your exercises...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Dumbbell className="w-16 h-16 text-[#55A0C2]" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-[#55A0C2] to-[#0082C3] bg-clip-text text-transparent">
            Your Personalized Exercises
          </h1>
          <p className="text-blue-200 text-lg mb-4">
            Based on your profile: {profile.fitness_level} level, focused on {profile.primary_goal.replace('_', ' ')}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {profile.practiced_sports.map(sport => (
              <span
                key={sport}
                className="px-3 py-1 bg-[#0082C3]/30 rounded-full text-sm border border-[#55A0C2]/30"
              >
                {sport.replace('_', ' ')}
              </span>
            ))}
          </div>
        </div>

        <div className="mb-8 bg-gradient-to-r from-[#0082C3]/20 to-[#006BA6]/20 backdrop-blur-sm rounded-2xl p-6 border border-[#55A0C2]/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-[#0082C3] to-[#006BA6] rounded-full flex items-center justify-center flex-shrink-0">
                <Crown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1 flex items-center gap-2">
                  Unlock Premium Features
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                </h3>
                <p className="text-blue-200 text-sm">
                  Get access to 200+ exercises, video demos, AI analysis, and personal coaching
                </p>
              </div>
            </div>
            <button
              onClick={onShowPricing}
              className="px-6 py-3 bg-gradient-to-r from-[#0082C3] to-[#006BA6] rounded-lg font-semibold hover:from-[#55A0C2] hover:to-[#0082C3] transition-all shadow-lg whitespace-nowrap"
            >
              View Plans
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exercises.map((exercise) => (
            <div
              key={exercise.id}
              className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-xl border border-[#0082C3]/20 hover:border-[#55A0C2]/50 transition-all duration-300 hover:scale-[1.02] cursor-pointer group"
              onClick={() => onSelectExercise(exercise)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(exercise.difficulty)}`}>
                    {exercise.difficulty}
                  </span>
                </div>
              </div>

              <h3 className="text-xl font-bold mb-2 text-blue-100 group-hover:text-[#55A0C2] transition-colors">
                {exercise.name}
              </h3>

              <p className="text-blue-200 text-sm mb-4">
                {exercise.description}
              </p>

              <div className="mb-4">
                <p className="text-xs text-[#55A0C2] mb-2">Target Muscles:</p>
                <div className="flex flex-wrap gap-1">
                  {exercise.target_muscles.map((muscle) => (
                    <span
                      key={muscle}
                      className="px-2 py-0.5 bg-blue-700/30 rounded text-xs"
                    >
                      {muscle}
                    </span>
                  ))}
                </div>
              </div>

              {exercise.equipment_needed.length > 0 && exercise.equipment_needed[0] !== 'none' && (
                <div className="mb-4">
                  <p className="text-xs text-[#55A0C2] mb-2">Equipment:</p>
                  <div className="flex flex-wrap gap-1">
                    {exercise.equipment_needed.map((equipment) => (
                      <span
                        key={equipment}
                        className="px-2 py-0.5 bg-slate-700/50 rounded text-xs"
                      >
                        {equipment}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-[#0082C3]/20">
                <span className="text-sm text-[#55A0C2]">View Instructions</span>
                <ArrowRight className="w-5 h-5 text-[#55A0C2] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
