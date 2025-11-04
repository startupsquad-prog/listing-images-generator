-- Create prompts table for storing generation prompts
CREATE TABLE IF NOT EXISTS prompts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  prompt_number INTEGER NOT NULL UNIQUE CHECK (prompt_number BETWEEN 1 AND 5),
  title TEXT NOT NULL,
  prompt TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_prompts_prompt_number ON prompts(prompt_number);
CREATE INDEX IF NOT EXISTS idx_prompts_is_active ON prompts(is_active);

-- Insert default prompts
INSERT INTO prompts (prompt_number, title, prompt, description) VALUES
  (1, 'White Background Product Shot', 
   'Create an Amazon-compliant product image with a pure white background. The product should be the main focus, professionally lit with studio-level effects. Add subtle feature icons around the product highlighting key benefits. Ensure high resolution and professional quality suitable for Amazon listings.',
   'Clean, professional product image with white background and feature highlights'),
  
  (2, 'Lifestyle Setting',
   'Generate a lifestyle product image showing the product in an attractive, realistic use case setting. Add elegant text highlights and callouts that showcase the product benefits. Include a clean, modern background that complements the product. Maintain Amazon compliance with clear product visibility.',
   'Product shown in a realistic lifestyle context with text callouts'),
  
  (3, 'Creative Vibrant Background',
   'Create a creative product image with a vibrant, eye-catching background. The product should be shown as a clean cutout with professional isolation. Add creative graphics, vectors, and visual elements that enhance the product appeal. Include studio-level lighting and effects for maximum visual impact.',
   'Eye-catching creative design with vibrant background and graphics'),
  
  (4, 'Studio Premium Lighting',
   'Generate a professional studio product image with premium lighting effects. Add feature callout icons and text overlays that highlight the most important product features. Use a subtle, sophisticated background that makes the product stand out. Optimize for maximum sales appeal and Amazon compliance.',
   'Premium studio lighting with feature callouts and overlays'),
  
  (5, 'Sales-Optimized Design',
   'Create a sales-optimized product image with layered graphics, creative backgrounds, and strategic text placement. Include feature icons, benefit highlights, and visual elements that drive conversions. Apply studio-level effects and professional post-processing. Design for maximum Amazon listing performance.',
   'Conversion-optimized design with layered graphics and strategic elements')
ON CONFLICT (prompt_number) DO NOTHING;

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_prompts_updated_at BEFORE UPDATE ON prompts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all users to read prompts (since these are configuration, not sensitive data)
CREATE POLICY "Allow public read access to prompts"
  ON prompts
  FOR SELECT
  USING (true);

-- Create policy to allow all users (authenticated and anonymous) to update prompts
-- This allows configuration changes through the UI without requiring authentication
CREATE POLICY "Allow all users to update prompts"
  ON prompts
  FOR UPDATE
  USING (true)
  WITH CHECK (true);
