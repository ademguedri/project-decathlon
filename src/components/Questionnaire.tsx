import { useState } from 'react';
import { Moon, Star, CheckCircle2 } from 'lucide-react';
import { QuestionnaireData } from '../types';

interface QuestionnaireProps {
  onComplete: (data: QuestionnaireData) => void;
  onBack?: () => void;
}

export function Questionnaire({ onComplete, onBack }: QuestionnaireProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<QuestionnaireData>({
    fitness_level: '',
    practiced_sports: [],
    primary_goal: '',
    age_group: '',
    training_frequency: '',
    injury_history: false,
  });

  const questions = [
    {
      id: 'fitness_level',
      question: 'What is your current fitness level?',
      type: 'single',
      options: [
        { value: 'beginner', label: 'Beginner', description: 'Just starting my fitness journey' },
        { value: 'intermediate', label: 'Intermediate', description: 'I exercise regularly' },
        { value: 'advanced', label: 'Advanced', description: 'I have extensive training experience' },
      ],
    },
    {
      id: 'practiced_sports',
      question: 'Which sports or activities do you practice?',
      type: 'multiple',
      options: [
        { value: 'strength_training', label: 'Strength Training' },
        { value: 'yoga', label: 'Yoga / Pilates' },
        { value: 'running', label: 'Running' },
        { value: 'swimming', label: 'Swimming' },
        { value: 'cycling', label: 'Cycling' },
        { value: 'team_sports', label: 'Team Sports' },
        { value: 'martial_arts', label: 'Martial Arts' },
        { value: 'other', label: 'Other' },
      ],
    },
    {
      id: 'primary_goal',
      question: 'What is your primary fitness goal?',
      type: 'single',
      options: [
        { value: 'injury_prevention', label: 'Injury Prevention', description: 'Stay safe and healthy' },
        { value: 'strength', label: 'Build Strength', description: 'Get stronger and more powerful' },
        { value: 'flexibility', label: 'Improve Flexibility', description: 'Increase range of motion' },
        { value: 'endurance', label: 'Build Endurance', description: 'Improve stamina and conditioning' },
        { value: 'general_fitness', label: 'General Fitness', description: 'Overall health and wellness' },
      ],
    },
    {
      id: 'age_group',
      question: 'What is your age group?',
      type: 'single',
      options: [
        { value: '18-25', label: '18-25 years' },
        { value: '26-35', label: '26-35 years' },
        { value: '36-45', label: '36-45 years' },
        { value: '46-55', label: '46-55 years' },
        { value: '56+', label: '56+ years' },
      ],
    },
    {
      id: 'training_frequency',
      question: 'How often do you train?',
      type: 'single',
      options: [
        { value: '1-2', label: '1-2 times per week' },
        { value: '3-4', label: '3-4 times per week' },
        { value: '5-6', label: '5-6 times per week' },
        { value: 'daily', label: 'Daily' },
      ],
    },
    {
      id: 'injury_history',
      question: 'Do you have any injury history or current physical limitations?',
      type: 'boolean',
      options: [
        { value: 'true', label: 'Yes', description: 'I have or had injuries' },
        { value: 'false', label: 'No', description: 'No significant injury history' },
      ],
    },
  ];

  const currentQuestion = questions[currentStep];

  const handleSelect = (value: string) => {
    const question = questions[currentStep];

    if (question.type === 'single') {
      setFormData({ ...formData, [question.id]: value });
    } else if (question.type === 'boolean') {
      setFormData({ ...formData, [question.id]: value === 'true' });
    } else if (question.type === 'multiple') {
      const current = formData[question.id as keyof QuestionnaireData] as string[];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      setFormData({ ...formData, [question.id]: updated });
    }
  };

  const isSelected = (value: string) => {
    const question = questions[currentStep];
    const fieldValue = formData[question.id as keyof QuestionnaireData];

    if (question.type === 'multiple') {
      return (fieldValue as string[]).includes(value);
    } else if (question.type === 'boolean') {
      return fieldValue.toString() === value;
    }
    return fieldValue === value;
  };

  const canProceed = () => {
    const question = questions[currentStep];
    const value = formData[question.id as keyof QuestionnaireData];

    if (question.type === 'multiple') {
      return (value as string[]).length > 0;
    }
    return value !== '' && value !== undefined;
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(formData);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else if (onBack) {
      onBack();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex justify-center mb-4">
            <Moon className="w-16 h-16 text-[#55A0C2] animate-pulse" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-[#55A0C2] to-[#0082C3] bg-clip-text text-transparent">
            Night Fitness Profile
          </h1>
          <p className="text-blue-200 text-lg">
            Let's create your personalized training journey
          </p>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-[#55A0C2]">
              Question {currentStep + 1} of {questions.length}
            </span>
            <div className="flex gap-1">
              {questions.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-8 rounded-full transition-all duration-300 ${
                    index <= currentStep ? 'bg-[#55A0C2]' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-[#0082C3]/20 animate-slide-up">
          <div className="flex items-start gap-3 mb-6">
            <Star className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
            <h2 className="text-2xl font-semibold text-blue-100">
              {currentQuestion.question}
            </h2>
          </div>

          <div className="space-y-3">
            {currentQuestion.options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleSelect(option.value)}
                className={`w-full p-4 rounded-xl text-left transition-all duration-200 transform hover:scale-[1.02] ${
                  isSelected(option.value)
                    ? 'bg-[#0082C3] border-2 border-[#55A0C2] shadow-lg shadow-[#0082C3]/50'
                    : 'bg-slate-700/50 border-2 border-slate-600 hover:border-[#0082C3]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="font-semibold text-lg mb-1">{option.label}</div>
                    {'description' in option && option.description && (
                      <div className="text-sm text-blue-200">{option.description}</div>
                    )}
                  </div>
                  {isSelected(option.value) && (
                    <CheckCircle2 className="w-6 h-6 text-[#55A0C2] flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="flex gap-4 mt-8">
            {(currentStep > 0 || onBack) && (
              <button
                onClick={handleBack}
                className="px-6 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors"
              >
                Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all duration-200 ${
                canProceed()
                  ? 'bg-gradient-to-r from-[#0082C3] to-[#006BA6] hover:from-[#55A0C2] hover:to-[#0082C3] shadow-lg shadow-[#0082C3]/50'
                  : 'bg-slate-700 cursor-not-allowed opacity-50'
              }`}
            >
              {currentStep < questions.length - 1 ? 'Next' : 'Complete Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
