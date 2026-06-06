import { NextResponse } from 'next/server';
import { getSmartRecommendations } from '@/services/recommender';

export async function POST(request) {
  try {
    const body = await request.json();
    
    // Accept the full user preference profiles (genre, mood, runtime, era, ratingThreshold)
    // as described in the implementation plan.
    const recommendations = getSmartRecommendations(body);
    
    return NextResponse.json({ recommendations }, { status: 200 });
  } catch (error) {
    console.error('Recommendation API error:', error);
    return NextResponse.json({ error: 'Failed to fetch recommendations' }, { status: 500 });
  }
}

