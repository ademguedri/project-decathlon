import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Exercise, ExerciseInstruction, ProductRecommendation } from '../types';
import { ArrowLeft, CheckCircle2, AlertTriangle, Shield, ShoppingCart, Star, ExternalLink } from 'lucide-react';

interface ExerciseDetailProps {
  exercise: Exercise;
  onBack: () => void;
}

export function ExerciseDetail({ exercise, onBack }: ExerciseDetailProps) {
  const [instructions, setInstructions] = useState<ExerciseInstruction[]>([]);
  const [products, setProducts] = useState<ProductRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    loadExerciseDetails();
  }, [exercise.id]);

  const loadExerciseDetails = async () => {
    try {
      const [instructionsResult, productsResult] = await Promise.all([
        supabase
          .from('exercise_instructions')
          .select('*')
          .eq('exercise_id', exercise.id)
          .order('step_number'),
        supabase
          .from('product_recommendations')
          .select('*')
          .eq('exercise_id', exercise.id),
      ]);

      if (instructionsResult.error) throw instructionsResult.error;
      if (productsResult.error) throw productsResult.error;

      setInstructions(instructionsResult.data || []);
      setProducts(productsResult.data || []);
    } catch (error) {
      console.error('Error loading exercise details:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleStepCompletion = (stepNumber: number) => {
    setCompletedSteps(prev =>
      prev.includes(stepNumber)
        ? prev.filter(s => s !== stepNumber)
        : [...prev, stepNumber]
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'text-green-400';
      case 'intermediate': return 'text-yellow-400';
      case 'advanced': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-blue-200">Loading exercise details...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-[#55A0C2] hover:text-blue-200 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Exercises
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-[#0082C3]/20 mb-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[#55A0C2] to-[#0082C3] bg-clip-text text-transparent">
                    {exercise.name}
                  </h1>
                  <p className="text-blue-200 text-lg">{exercise.description}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getDifficultyColor(exercise.difficulty)}`}>
                  {exercise.difficulty}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-700/30 rounded-lg p-4">
                  <h3 className="text-sm text-[#55A0C2] mb-2 font-semibold">Target Muscles</h3>
                  <div className="flex flex-wrap gap-2">
                    {exercise.target_muscles.map((muscle) => (
                      <span key={muscle} className="px-2 py-1 bg-[#0082C3]/30 rounded text-sm capitalize">
                        {muscle}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-700/30 rounded-lg p-4">
                  <h3 className="text-sm text-[#55A0C2] mb-2 font-semibold">Equipment Needed</h3>
                  <div className="flex flex-wrap gap-2">
                    {exercise.equipment_needed.map((equipment) => (
                      <span key={equipment} className="px-2 py-1 bg-slate-600/50 rounded text-sm capitalize">
                        {equipment}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-full bg-[#0082C3] flex items-center justify-center">
                    <span className="text-sm font-bold">{currentStep + 1}</span>
                  </div>
                  <span className="text-[#55A0C2]">of {instructions.length} steps</span>
                </div>
                <div className="flex gap-1">
                  {instructions.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStep(index)}
                      className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                        index === currentStep
                          ? 'bg-[#55A0C2] scale-105'
                          : completedSteps.includes(index + 1)
                          ? 'bg-green-500'
                          : 'bg-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {instructions[currentStep] && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-gradient-to-r from-[#0082C3]/20 to-[#006BA6]/20 rounded-xl p-6 border border-[#55A0C2]/30">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#0082C3] flex items-center justify-center flex-shrink-0 text-xl font-bold">
                        {instructions[currentStep].step_number}
                      </div>
                      <div className="flex-1">
                        <p className="text-lg text-blue-50 leading-relaxed">
                          {instructions[currentStep].instruction}
                        </p>
                      </div>
                    </div>
                  </div>

                  {instructions[currentStep].common_mistake && (
                    <div className="bg-orange-900/20 rounded-xl p-4 border border-orange-500/30">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-orange-300 mb-1">Common Mistake</h4>
                          <p className="text-orange-100 text-sm">{instructions[currentStep].common_mistake}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {instructions[currentStep].safety_tip && (
                    <div className="bg-green-900/20 rounded-xl p-4 border border-green-500/30">
                      <div className="flex items-start gap-3">
                        <Shield className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <h4 className="font-semibold text-green-300 mb-1">Safety Tip</h4>
                          <p className="text-green-100 text-sm">{instructions[currentStep].safety_tip}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                      disabled={currentStep === 0}
                      className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                        currentStep === 0
                          ? 'bg-slate-700 cursor-not-allowed opacity-50'
                          : 'bg-slate-700 hover:bg-slate-600'
                      }`}
                    >
                      Previous
                    </button>

                    <button
                      onClick={() => toggleStepCompletion(instructions[currentStep].step_number)}
                      className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                        completedSteps.includes(instructions[currentStep].step_number)
                          ? 'bg-green-600 hover:bg-green-500'
                          : 'bg-[#0082C3] hover:bg-[#55A0C2]'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      {completedSteps.includes(instructions[currentStep].step_number)
                        ? 'Completed'
                        : 'Mark as Complete'}
                    </button>

                    <button
                      onClick={() => setCurrentStep(Math.min(instructions.length - 1, currentStep + 1))}
                      disabled={currentStep === instructions.length - 1}
                      className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                        currentStep === instructions.length - 1
                          ? 'bg-slate-700 cursor-not-allowed opacity-50'
                          : 'bg-slate-700 hover:bg-slate-600'
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-[#0082C3]/20">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-400" />
                Visual Guide
              </h2>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-[#0082C3]/20 to-[#006BA6]/20 rounded-xl p-6 border border-[#55A0C2]/30 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 bg-[#0082C3] rounded-full flex items-center justify-center text-3xl">
                    🧍
                  </div>
                  <h3 className="font-semibold mb-2">Starting Position</h3>
                  <p className="text-sm text-blue-200">Proper stance and alignment</p>
                </div>

                <div className="bg-gradient-to-br from-[#0082C3]/20 to-[#006BA6]/20 rounded-xl p-6 border border-[#55A0C2]/30 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 bg-[#0082C3] rounded-full flex items-center justify-center text-3xl">
                    🏃
                  </div>
                  <h3 className="font-semibold mb-2">Movement Phase</h3>
                  <p className="text-sm text-blue-200">Execute with control</p>
                </div>

                <div className="bg-gradient-to-br from-[#0082C3]/20 to-[#006BA6]/20 rounded-xl p-6 border border-[#55A0C2]/30 text-center">
                  <div className="w-16 h-16 mx-auto mb-3 bg-[#0082C3] rounded-full flex items-center justify-center text-3xl">
                    ✅
                  </div>
                  <h3 className="font-semibold mb-2">End Position</h3>
                  <p className="text-sm text-blue-200">Complete the movement</p>
                </div>
              </div>

              <div className="mt-6 bg-blue-900/20 rounded-xl p-4 border border-blue-500/30">
                <p className="text-sm text-blue-200 text-center">
                  <strong>Pro Tip:</strong> Film yourself performing the exercise to compare with these positions and identify areas for improvement.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-[#0082C3]/20 sticky top-4">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <ShoppingCart className="w-6 h-6 text-[#55A0C2]" />
                Recommended Gear
              </h2>

              {products.length > 0 ? (
                <div className="space-y-4">
                  {products.map((product) => (
                    <a
                      key={product.id}
                      href={product.product_url || 'https://www.decathlon.com'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block bg-slate-700/50 rounded-xl p-4 border border-slate-600 hover:border-[#55A0C2]/50 transition-all hover:scale-[1.02] cursor-pointer group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-semibold text-blue-100 group-hover:text-[#55A0C2] transition-colors">
                          {product.product_name}
                        </h3>
                        <ExternalLink className="w-4 h-4 text-[#55A0C2] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>

                      <p className="text-xs text-[#55A0C2] mb-2">{product.product_category}</p>
                      <p className="text-sm text-blue-200 mb-3">{product.product_description}</p>

                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-green-400">{product.estimated_price}</span>
                        <span className="text-xs text-[#55A0C2]">at Decathlon</span>
                      </div>
                    </a>
                  ))}

                  <div className="pt-4 border-t border-slate-600">
                    <a
                      href="https://www.decathlon.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-3 bg-gradient-to-r from-orange-600 to-orange-500 rounded-lg text-center font-semibold hover:from-orange-500 hover:to-orange-400 transition-all"
                    >
                      Visit Decathlon Store
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-[#55A0C2] text-sm text-center py-8">
                  No equipment needed for this exercise!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
