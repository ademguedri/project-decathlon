import { Moon, Star, Dumbbell, Shield, ArrowRight, Crown, LogIn } from 'lucide-react';

interface LandingProps {
  onStart: () => void;
  onShowPricing: () => void;
  onShowAuth: () => void;
  isAuthenticated: boolean;
}

export function Landing({ onStart, onShowPricing, onShowAuth, isAuthenticated }: LandingProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#0082C3] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-[#006BA6] rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-12">
        {!isAuthenticated && (
          <div className="absolute top-6 right-6">
            <button
              onClick={onShowAuth}
              className="flex items-center gap-2 px-6 py-3 bg-slate-800/50 backdrop-blur-sm border border-[#0082C3]/30 rounded-full text-blue-200 hover:bg-slate-700/50 hover:border-[#55A0C2] transition-all duration-300"
            >
              <LogIn className="w-5 h-5" />
              Sign In
            </button>
          </div>
        )}

        <div className="max-w-5xl mx-auto text-center">
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <Moon className="w-24 h-24 text-[#55A0C2] animate-pulse" />
              <Star className="w-8 h-8 text-yellow-300 absolute -top-2 -right-2 animate-spin-slow" />
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            <span className="bg-gradient-to-r from-[#55A0C2] via-[#0082C3] to-[#55A0C2] bg-clip-text text-transparent">
              Night Fitness
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-blue-200 mb-12 max-w-3xl mx-auto leading-relaxed">
            Train under the stars. Master your form. Prevent injuries. Your personal CTO of posture health.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onStart}
              className="group px-8 py-4 bg-gradient-to-r from-[#0082C3] to-[#006BA6] rounded-full text-lg font-semibold hover:from-[#55A0C2] hover:to-[#0082C3] transition-all duration-300 shadow-lg shadow-[#0082C3]/50 hover:shadow-[#0082C3]/70 hover:scale-105 inline-flex items-center gap-3"
            >
              Start Your Journey
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onShowPricing}
              className="group px-8 py-4 bg-slate-800/50 border-2 border-[#0082C3]/50 rounded-full text-lg font-semibold hover:bg-slate-700/50 hover:border-[#0082C3] transition-all duration-300 inline-flex items-center gap-3"
            >
              <Crown className="w-5 h-5 text-yellow-400" />
              View Premium Plans
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-24">
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-[#0082C3]/20 hover:border-[#55A0C2]/50 transition-all hover:scale-[1.02] group">
              <div className="w-16 h-16 mx-auto mb-4 bg-[#0082C3]/20 rounded-full flex items-center justify-center group-hover:bg-[#0082C3]/30 transition-colors">
                <Dumbbell className="w-8 h-8 text-[#55A0C2]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-blue-100">Personalized Training</h3>
              <p className="text-blue-200">
                Get exercise recommendations tailored to your fitness level, goals, and experience.
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-[#0082C3]/20 hover:border-[#55A0C2]/50 transition-all hover:scale-[1.02] group">
              <div className="w-16 h-16 mx-auto mb-4 bg-[#0082C3]/20 rounded-full flex items-center justify-center group-hover:bg-[#0082C3]/30 transition-colors">
                <Shield className="w-8 h-8 text-[#55A0C2]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-blue-100">Injury Prevention</h3>
              <p className="text-blue-200">
                Learn proper form with detailed instructions, safety tips, and common mistake warnings.
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-[#0082C3]/20 hover:border-[#55A0C2]/50 transition-all hover:scale-[1.02] group">
              <div className="w-16 h-16 mx-auto mb-4 bg-[#0082C3]/20 rounded-full flex items-center justify-center group-hover:bg-[#0082C3]/30 transition-colors">
                <Star className="w-8 h-8 text-[#55A0C2]" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-blue-100">Expert Guidance</h3>
              <p className="text-blue-200">
                Step-by-step visual guides and equipment recommendations from Decathlon.
              </p>
            </div>
          </div>

          <div className="mt-16 text-[#55A0C2] text-sm">
            <p>Built for the Decathlon Night Hackathon Challenge</p>
            <p className="mt-2">Connecting computing with sports for a healthier tomorrow</p>
          </div>
        </div>
      </div>
    </div>
  );
}
