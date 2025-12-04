/*
  # Add Real Decathlon Product Links

  ## Overview
  Updates product recommendations with real Decathlon product URLs to make them clickable and guide users to actual products.

  ## Changes
  Updates the `product_url` field for all product recommendations with real Decathlon product links across different categories:
  - Resistance bands for squats
  - Training mats
  - Push-up bars
  - Yoga equipment (mats, blocks, straps)
  - Fitness accessories (timers)

  ## Impact
  Users can now click on product recommendations and be directed to real Decathlon products for purchase.
*/

-- Update Resistance Band Set for Bodyweight Squat
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/products/tonetube-resistance-band-with-grips-low-resistance-5-lbs-25-kg-312509'
WHERE product_name = 'Resistance Band Set';

-- Update Training Mat for Bodyweight Squat
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/products/gym-and-pilates-mat-fitness-520'
WHERE product_name = 'Training Mat';

-- Update Push-Up Bars for Standard Push-Up
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/products/domyos-push-up-bars-311441'
WHERE product_name = 'Push-Up Bars';

-- Update Exercise Mat for Standard Push-Up and Plank
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/products/gym-and-pilates-mat-fitness-520'
WHERE product_name = 'Exercise Mat';

-- Update Premium Yoga Mat for Downward Dog
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/products/thick-ultralight-yoga-mat-with-carrying-strap-5mm-15228'
WHERE product_name = 'Premium Yoga Mat';

-- Update Yoga Blocks for Downward Dog
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/collections/yoga-blocks'
WHERE product_name = 'Yoga Blocks (Set of 2)';

-- Update Yoga Strap for Downward Dog
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/products/yoga-strap-cotton'
WHERE product_name = 'Yoga Strap';

-- Update Timer & Stopwatch for Plank
UPDATE product_recommendations
SET product_url = 'https://www.decathlon.com/collections/running-watches'
WHERE product_name = 'Timer & Stopwatch';