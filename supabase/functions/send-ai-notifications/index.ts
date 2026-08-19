// supabase/functions/send-ai-notifications/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Environment variables (set in Supabase)
const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') || '';
const TOMORROW_IO_API_KEY = Deno.env.get('TOMORROW_IO_API_KEY') || '';

interface UserCrop {
  id: string;
  user_id: string;
  crop_id: string;
  crop_name: string;
  planting_date: string;
  days_since_planting: number;
}

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  phone_number: string;
}

interface SoilData {
  moisture: number;
  ph: number;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  type: string;
}

serve(async (req) => {
  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get all users with active crops
    const { data: usersWithCrops, error: cropsError } = await supabaseClient
      .from('user_crops')
      .select('*, user_profiles(*)')
      .gte('days_since_planting', 0);

    if (cropsError) throw cropsError;

    const notifications = [];

    for (const userCrop of usersWithCrops || []) {
      // Get user's soil data from AsyncStorage (you'll need to migrate this to Supabase)
      const { data: soilData } = await supabaseClient
        .from('user_soil_data')
        .select('*')
        .eq('user_id', userCrop.user_id)
        .single();

      // Get weather data for user's location
      const { data: userLocation } = await supabaseClient
        .from('user_locations')
        .select('*')
        .eq('user_id', userCrop.user_id)
        .single();

      if (!userLocation) continue;

      // Fetch real-time weather
      const weatherResponse = await fetch(
        `https://api.tomorrow.io/v4/weather/realtime?location=${userLocation.latitude},${userLocation.longitude}&apikey=${TOMORROW_IO_API_KEY}&units=metric`
      );
      const weatherData = await weatherResponse.json();

      // Generate AI recommendation
      const aiRecommendation = await generateAIRecommendation(
        userCrop,
        soilData,
        weatherData,
        userLocation
      );

      if (aiRecommendation.shouldNotify) {
        // Store notification in database
        const { data: notification, error: notifError } = await supabaseClient
          .from('notifications')
          .insert({
            user_id: userCrop.user_id,
            title: aiRecommendation.title,
            message: aiRecommendation.message,
            type: aiRecommendation.type,
            priority: aiRecommendation.priority,
            created_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (!notifError) {
          notifications.push(notification);
        }
      }
    }

    // Return notifications that were created
    return new Response(
      JSON.stringify({
        success: true,
        notifications_created: notifications.length,
        notifications: notifications,
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in send-ai-notifications:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
});

async function generateAIRecommendation(
  userCrop: UserCrop,
  soilData: SoilData,
  weatherData: any,
  userLocation: any
): Promise<{
  shouldNotify: boolean;
  title: string;
  message: string;
  type: string;
  priority: string;
}> {
  const weather = weatherData?.data?.values || {};
  const cropAge = userCrop.days_since_planting;
  
  // Determine growth stage
  let growthStage = 'seedling';
  if (cropAge < 15) growthStage = 'germination';
  else if (cropAge < 45) growthStage = 'vegetative';
  else if (cropAge < 75) growthStage = 'flowering';
  else growthStage = 'maturation';

  // Create prompt for Gemini AI
  const prompt = `
    You are an expert agricultural advisor. Analyze this crop data and provide a recommendation:

    Crop: ${userCrop.crop_name}
    Growth Stage: ${growthStage} (${cropAge} days since planting)
    
    Current Conditions:
    - Temperature: ${weather.temperature || 'N/A'}°C
    - Humidity: ${weather.humidity || 'N/A'}%
    - Rain Probability: ${weather.precipitationProbability || 'N/A'}%
    - Soil Moisture: ${soilData?.moisture || 'N/A'}%
    - Soil pH: ${soilData?.ph || 'N/A'}
    - Nitrogen: ${soilData?.nitrogen || 'N/A'}
    - Phosphorus: ${soilData?.phosphorus || 'N/A'}
    - Potassium: ${soilData?.potassium || 'N/A'}

    Based on this data, determine if the farmer needs to take action. Consider:
    1. Water requirements (too dry or too wet)
    2. Nutrient deficiencies
    3. Temperature stress
    4. Disease risk based on humidity
    5. General crop health

    Return a JSON object with:
    {
      "shouldNotify": boolean,
      "title": "short action-oriented title",
      "message": "detailed actionable advice",
      "type": "water" | "nutrient" | "weather" | "pest" | "general",
      "priority": "high" | "medium" | "low"
    }

    Only notify if there's a genuine concern that needs immediate attention.
  `;

  try {
    const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 500,
        }
      })
    });

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (error) {
    console.error('AI recommendation error:', error);
  }

  // Fallback recommendations based on simple rules
  const shouldNotify = 
    (weather.humidity > 80 && weather.temperature > 30) ||
    (soilData?.moisture < 30) ||
    (weather.precipitationProbability > 70 && cropAge < 30);

  if (shouldNotify) {
    if (soilData?.moisture < 30) {
      return {
        shouldNotify: true,
        title: '⚠️ Low Soil Moisture',
        message: `Your ${userCrop.crop_name} field has low soil moisture (${soilData.moisture}%). Consider irrigating today.`,
        type: 'water',
        priority: 'high'
      };
    } else if (weather.humidity > 80 && weather.temperature > 30) {
      return {
        shouldNotify: true,
        title: '🌡️ Heat & Humidity Alert',
        message: `High humidity (${weather.humidity}%) and temperature (${weather.temperature}°C) may promote fungal diseases. Consider preventive spraying.`,
        type: 'weather',
        priority: 'medium'
      };
    }
  }

  return {
    shouldNotify: false,
    title: '',
    message: '',
    type: 'general',
    priority: 'low'
  };
}