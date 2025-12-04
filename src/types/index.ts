export interface UserProfile {
  id?: string;
  fitness_level: string;
  practiced_sports: string[];
  primary_goal: string;
  age_group: string;
  training_frequency: string;
  injury_history: boolean;
  created_at?: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: string;
  difficulty: string;
  description: string;
  target_muscles: string[];
  equipment_needed: string[];
  created_at?: string;
}

export interface ExerciseInstruction {
  id: string;
  exercise_id: string;
  step_number: number;
  instruction: string;
  common_mistake: string | null;
  safety_tip: string | null;
}

export interface ProductRecommendation {
  id: string;
  exercise_id: string;
  product_name: string;
  product_category: string;
  product_description: string;
  estimated_price: string;
  product_url: string | null;
}

export interface QuestionnaireData {
  fitness_level: string;
  practiced_sports: string[];
  primary_goal: string;
  age_group: string;
  training_frequency: string;
  injury_history: boolean;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  max_exercises: number;
  has_video_content: boolean;
  has_ai_analysis: boolean;
  has_coaching: boolean;
  is_active: boolean;
  created_at?: string;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: 'active' | 'expired' | 'cancelled' | 'pending';
  billing_cycle: 'monthly' | 'yearly';
  started_at?: string;
  expires_at?: string;
  auto_renew: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Payment {
  id: string;
  user_id: string;
  subscription_id?: string;
  plan_id: string;
  payment_ref?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  payment_method?: string;
  konnect_payment_url?: string;
  order_id?: string;
  metadata?: Record<string, unknown>;
  paid_at?: string;
  created_at?: string;
}
