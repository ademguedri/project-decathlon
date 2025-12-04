import { useState } from 'react';
import { Landing } from './components/Landing';
import { Questionnaire } from './components/Questionnaire';
import { ExerciseList } from './components/ExerciseList';
import { ExerciseDetail } from './components/ExerciseDetail';
import { PricingPage } from './components/PricingPage';
import { Checkout } from './components/Checkout';
import { Auth } from './components/Auth';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { QuestionnaireData, Exercise, SubscriptionPlan } from './types';
import { User as UserIcon, LogOut, Loader2 } from 'lucide-react';

type AppState = 'landing' | 'auth' | 'questionnaire' | 'exercises' | 'exercise-detail' | 'pricing' | 'checkout';

function AppContent() {
  const { user, loading: authLoading, signOut } = useAuth();
  const [state, setState] = useState<AppState>('landing');
  const [profile, setProfile] = useState<QuestionnaireData | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const handleStart = () => {
    setState('questionnaire');
  };

  const handleBackFromQuestionnaire = () => {
    setState('landing');
  };

  const handleShowAuth = () => {
    setState('auth');
  };

  const handleAuthSuccess = () => {
    setState('questionnaire');
  };

  const handleBackFromAuth = () => {
    setState('landing');
  };

  const handleSignOut = async () => {
    await signOut();
    setState('landing');
    setProfile(null);
  };

  const handleQuestionnaireComplete = (data: QuestionnaireData) => {
    setProfile(data);
    setState('exercises');
  };

  const handleSelectExercise = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setState('exercise-detail');
  };

  const handleBackToExercises = () => {
    setState('exercises');
    setSelectedExercise(null);
  };

  const handleShowPricing = () => {
    setState('pricing');
  };

  const handleSelectPlan = (plan: SubscriptionPlan, cycle: 'monthly' | 'yearly') => {
    setSelectedPlan(plan);
    setBillingCycle(cycle);
    setState('checkout');
  };

  const handleBackToPricing = () => {
    setState('pricing');
    setSelectedPlan(null);
  };

  const handleBackFromPricing = () => {
    setState(profile ? 'exercises' : 'landing');
  };

  const handlePaymentSuccess = () => {
    setState('exercises');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
          <p className="text-purple-200">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user && state !== 'landing' && state !== 'auth' && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3">
          <div className="bg-slate-800/50 backdrop-blur-sm px-4 py-2 rounded-full border border-purple-500/20 flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-purple-300" />
            <span className="text-sm text-purple-200">{user.email}</span>
          </div>
          <button
            onClick={handleSignOut}
            className="bg-slate-800/50 backdrop-blur-sm p-2 rounded-full border border-purple-500/20 hover:bg-slate-700/50 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5 text-purple-300" />
          </button>
        </div>
      )}

      {state === 'landing' && (
        <Landing
          onStart={handleStart}
          onShowPricing={handleShowPricing}
          onShowAuth={handleShowAuth}
          isAuthenticated={!!user}
        />
      )}
      {state === 'auth' && <Auth onBack={handleBackFromAuth} onSuccess={handleAuthSuccess} />}
      {state === 'questionnaire' && (
        <Questionnaire
          onComplete={handleQuestionnaireComplete}
          onBack={handleBackFromQuestionnaire}
        />
      )}
      {state === 'exercises' && profile && (
        <ExerciseList
          profile={profile}
          onSelectExercise={handleSelectExercise}
          onShowPricing={handleShowPricing}
        />
      )}
      {state === 'exercise-detail' && selectedExercise && (
        <ExerciseDetail exercise={selectedExercise} onBack={handleBackToExercises} />
      )}
      {state === 'pricing' && (
        <PricingPage onSelectPlan={handleSelectPlan} onBack={handleBackFromPricing} />
      )}
      {state === 'checkout' && selectedPlan && (
        <Checkout
          plan={selectedPlan}
          billingCycle={billingCycle}
          onBack={handleBackToPricing}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
