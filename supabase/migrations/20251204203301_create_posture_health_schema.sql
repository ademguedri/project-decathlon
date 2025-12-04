/*
  # Posture Health Application Schema

  ## Overview
  Database schema for a posture health application that helps users perform exercises correctly.

  ## New Tables

  ### 1. `user_profiles`
  Stores user sports profiles from the questionnaire
  - `id` (uuid, primary key)
  - `fitness_level` (text) - beginner, intermediate, advanced
  - `practiced_sports` (text array) - list of sports they practice
  - `primary_goal` (text) - fitness goal (strength, flexibility, injury_prevention, etc.)
  - `age_group` (text) - age range
  - `training_frequency` (text) - how often they train
  - `injury_history` (boolean) - whether they have injury history
  - `created_at` (timestamptz)

  ### 2. `exercises`
  Master list of exercises with instructions
  - `id` (uuid, primary key)
  - `name` (text) - exercise name
  - `category` (text) - squat, push_up, yoga, etc.
  - `difficulty` (text) - beginner, intermediate, advanced
  - `description` (text) - brief description
  - `target_muscles` (text array) - muscle groups targeted
  - `equipment_needed` (text array) - required equipment
  - `created_at` (timestamptz)

  ### 3. `exercise_instructions`
  Detailed step-by-step instructions for each exercise
  - `id` (uuid, primary key)
  - `exercise_id` (uuid, foreign key)
  - `step_number` (integer)
  - `instruction` (text)
  - `common_mistake` (text)
  - `safety_tip` (text)

  ### 4. `product_recommendations`
  Decathlon product recommendations for exercises
  - `id` (uuid, primary key)
  - `exercise_id` (uuid, foreign key)
  - `product_name` (text)
  - `product_category` (text)
  - `product_description` (text)
  - `estimated_price` (text)
  - `product_url` (text)

  ## Security
  - Enable RLS on all tables
  - Public read access for exercises, instructions, and products
  - Authenticated users can manage their own profiles
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fitness_level text NOT NULL,
  practiced_sports text[] DEFAULT '{}',
  primary_goal text NOT NULL,
  age_group text NOT NULL,
  training_frequency text NOT NULL,
  injury_history boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create exercises table
CREATE TABLE IF NOT EXISTS exercises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  difficulty text NOT NULL,
  description text NOT NULL,
  target_muscles text[] DEFAULT '{}',
  equipment_needed text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create exercise_instructions table
CREATE TABLE IF NOT EXISTS exercise_instructions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id uuid REFERENCES exercises(id) ON DELETE CASCADE,
  step_number integer NOT NULL,
  instruction text NOT NULL,
  common_mistake text,
  safety_tip text
);

-- Create product_recommendations table
CREATE TABLE IF NOT EXISTS product_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exercise_id uuid REFERENCES exercises(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  product_category text NOT NULL,
  product_description text NOT NULL,
  estimated_price text NOT NULL,
  product_url text
);

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_instructions ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for exercises (public read)
CREATE POLICY "Anyone can view exercises"
  ON exercises FOR SELECT
  TO anon, authenticated
  USING (true);

-- RLS Policies for exercise_instructions (public read)
CREATE POLICY "Anyone can view exercise instructions"
  ON exercise_instructions FOR SELECT
  TO anon, authenticated
  USING (true);

-- RLS Policies for product_recommendations (public read)
CREATE POLICY "Anyone can view product recommendations"
  ON product_recommendations FOR SELECT
  TO anon, authenticated
  USING (true);

-- Insert sample exercises
INSERT INTO exercises (name, category, difficulty, description, target_muscles, equipment_needed) VALUES
('Bodyweight Squat', 'squat', 'beginner', 'A fundamental lower body exercise that builds strength and mobility', ARRAY['quadriceps', 'glutes', 'hamstrings'], ARRAY['none']),
('Goblet Squat', 'squat', 'intermediate', 'A squat variation holding weight at chest level for added resistance', ARRAY['quadriceps', 'glutes', 'core'], ARRAY['dumbbell', 'kettlebell']),
('Standard Push-Up', 'push_up', 'beginner', 'Classic upper body exercise for chest, shoulders, and triceps', ARRAY['chest', 'shoulders', 'triceps', 'core'], ARRAY['none']),
('Diamond Push-Up', 'push_up', 'advanced', 'A push-up variation with hands close together for tricep focus', ARRAY['triceps', 'chest', 'shoulders'], ARRAY['none']),
('Downward Dog', 'yoga', 'beginner', 'A foundational yoga pose that stretches and strengthens the entire body', ARRAY['shoulders', 'hamstrings', 'calves'], ARRAY['yoga mat']),
('Warrior II', 'yoga', 'intermediate', 'A standing yoga pose that builds strength and stability', ARRAY['legs', 'core', 'shoulders'], ARRAY['yoga mat']),
('Plank', 'core', 'beginner', 'An isometric core exercise that builds overall stability', ARRAY['core', 'shoulders', 'back'], ARRAY['none']),
('Mountain Climbers', 'cardio', 'intermediate', 'A dynamic exercise combining cardio and core strength', ARRAY['core', 'shoulders', 'legs'], ARRAY['none']);

-- Insert instructions for Bodyweight Squat
INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 1, 'Stand with feet shoulder-width apart, toes slightly pointed outward', 'Feet too narrow or too wide', 'Find a comfortable stance that allows natural movement'
FROM exercises WHERE name = 'Bodyweight Squat';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 2, 'Keep your chest up and core engaged throughout the movement', 'Rounding the back or leaning too far forward', 'Imagine a string pulling your chest upward'
FROM exercises WHERE name = 'Bodyweight Squat';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 3, 'Lower down by bending knees and hips, as if sitting back into a chair', 'Knees caving inward', 'Push your knees outward in line with your toes'
FROM exercises WHERE name = 'Bodyweight Squat';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 4, 'Descend until thighs are parallel to the ground or as low as comfortable', 'Going too deep without mobility', 'Only go as low as you can while maintaining good form'
FROM exercises WHERE name = 'Bodyweight Squat';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 5, 'Drive through your heels to return to standing position', 'Rising onto toes', 'Keep weight distributed through entire foot'
FROM exercises WHERE name = 'Bodyweight Squat';

-- Insert instructions for Standard Push-Up
INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 1, 'Start in a plank position with hands slightly wider than shoulder-width', 'Hands too wide or too narrow', 'Align hands with your chest, not shoulders'
FROM exercises WHERE name = 'Standard Push-Up';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 2, 'Keep your body in a straight line from head to heels', 'Sagging hips or raised hips', 'Engage your core and glutes to maintain alignment'
FROM exercises WHERE name = 'Standard Push-Up';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 3, 'Lower your body by bending elbows at a 45-degree angle', 'Elbows flaring out to 90 degrees', 'Tuck elbows slightly toward your body'
FROM exercises WHERE name = 'Standard Push-Up';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 4, 'Descend until chest nearly touches the ground', 'Not going low enough or bouncing', 'Control the descent, pause briefly at bottom'
FROM exercises WHERE name = 'Standard Push-Up';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 5, 'Push through palms to return to starting position', 'Losing core tension', 'Maintain rigid body throughout the movement'
FROM exercises WHERE name = 'Standard Push-Up';

-- Insert instructions for Downward Dog
INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 1, 'Start on hands and knees with hands shoulder-width apart', 'Hands too close together', 'Spread fingers wide for better stability'
FROM exercises WHERE name = 'Downward Dog';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 2, 'Tuck toes under and lift hips up and back, forming an inverted V-shape', 'Rushing the movement', 'Move slowly and with control'
FROM exercises WHERE name = 'Downward Dog';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 3, 'Press hands firmly into the mat and lengthen through your spine', 'Hunching shoulders up to ears', 'Draw shoulder blades down your back'
FROM exercises WHERE name = 'Downward Dog';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 4, 'Work to straighten legs, but keep a slight bend if hamstrings are tight', 'Forcing legs straight and rounding back', 'Prioritize a long spine over straight legs'
FROM exercises WHERE name = 'Downward Dog';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 5, 'Hold for 5-10 breaths, focusing on even weight distribution', 'Putting too much weight in hands', 'Shift weight toward legs as you build strength'
FROM exercises WHERE name = 'Downward Dog';

-- Insert instructions for Plank
INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 1, 'Start in a forearm plank position with elbows under shoulders', 'Elbows too far forward or back', 'Stack joints vertically for optimal support'
FROM exercises WHERE name = 'Plank';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 2, 'Engage your core and squeeze your glutes', 'Forgetting to engage muscles', 'Think about pulling belly button toward spine'
FROM exercises WHERE name = 'Plank';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 3, 'Keep body in straight line from head to heels', 'Hips sagging or piking up', 'Film yourself or use a mirror to check alignment'
FROM exercises WHERE name = 'Plank';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 4, 'Look at the floor to keep neck neutral', 'Looking up and straining neck', 'Maintain neutral spine throughout'
FROM exercises WHERE name = 'Plank';

INSERT INTO exercise_instructions (exercise_id, step_number, instruction, common_mistake, safety_tip)
SELECT id, 5, 'Hold for 20-60 seconds while breathing steadily', 'Holding breath', 'Breathe naturally throughout the hold'
FROM exercises WHERE name = 'Plank';

-- Insert product recommendations for Bodyweight Squat
INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Resistance Band Set', 'Training Accessories', 'Perfect for adding resistance to squats and improving form', '15-25€'
FROM exercises WHERE name = 'Bodyweight Squat';

INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Training Mat', 'Fitness Mats', 'Non-slip surface for safe indoor training', '20-30€'
FROM exercises WHERE name = 'Bodyweight Squat';

-- Insert product recommendations for Standard Push-Up
INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Push-Up Bars', 'Training Equipment', 'Ergonomic handles to reduce wrist strain', '15-20€'
FROM exercises WHERE name = 'Standard Push-Up';

INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Exercise Mat', 'Fitness Mats', 'Cushioned mat for comfortable floor exercises', '25-35€'
FROM exercises WHERE name = 'Standard Push-Up';

-- Insert product recommendations for Downward Dog
INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Premium Yoga Mat', 'Yoga Equipment', 'Non-slip yoga mat with excellent grip and cushioning', '30-50€'
FROM exercises WHERE name = 'Downward Dog';

INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Yoga Blocks (Set of 2)', 'Yoga Accessories', 'Support blocks for improving flexibility and form', '15-20€'
FROM exercises WHERE name = 'Downward Dog';

INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Yoga Strap', 'Yoga Accessories', 'Stretching strap to help achieve proper alignment', '10-15€'
FROM exercises WHERE name = 'Downward Dog';

-- Insert product recommendations for Plank
INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Exercise Mat', 'Fitness Mats', 'Comfortable mat for plank and core exercises', '20-30€'
FROM exercises WHERE name = 'Plank';

INSERT INTO product_recommendations (exercise_id, product_name, product_category, product_description, estimated_price)
SELECT id, 'Timer & Stopwatch', 'Training Accessories', 'Track your plank holds and improve over time', '10-15€'
FROM exercises WHERE name = 'Plank';