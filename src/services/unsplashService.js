// Unsplash API service for fetching mood board images
// Note: In a real app, you'd need an Unsplash API key
// For demo purposes, we'll use a fallback to a free image API

const UNSPLASH_API_KEY = import.meta.env.VITE_REACT_APP_UNSPLASH_ACCESS_KEY;
const UNSPLASH_BASE_URL = 'https://api.unsplash.com';

// Fallback to Pexels API if Unsplash key is not available
const PEXELS_API_KEY = import.meta.env.VITE_REACT_APP_PEXELS_API_KEY;
const PEXELS_BASE_URL = 'https://api.pexels.com/v1';

export const fetchImages = async (query, count = 12) => {
  console.log('🔍 fetchImages called with:', { query, count });
  console.log('🔑 Unsplash API Key:', UNSPLASH_API_KEY ? 'Present' : 'Missing');
  
  try {
    // Try Unsplash first if API key is available
    if (UNSPLASH_API_KEY) {
      console.log('📡 Making Unsplash API call...');
      const response = await fetch(
        `${UNSPLASH_BASE_URL}/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`,
        {
          headers: {
            'Authorization': `Client-ID ${UNSPLASH_API_KEY}`,
          },
        }
      );

      console.log('📊 Unsplash response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('📸 Unsplash data received:', data);
        const images = data.results.map(photo => ({
          id: photo.id,
          url: photo.urls.regular,
          alt: photo.alt_description || query,
          photographer: photo.user.name,
          photographerUrl: photo.user.links.html,
        }));
        console.log('🖼️ Processed Unsplash images:', images);
        return images;
      } else {
        console.error('❌ Unsplash API error:', response.status, response.statusText);
      }
    }

    // Fallback to Pexels if Unsplash fails or no key
    if (PEXELS_API_KEY) {
      console.log('📡 Making Pexels API call...');
      const response = await fetch(
        `${PEXELS_BASE_URL}/search?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`,
        {
          headers: {
            'Authorization': PEXELS_API_KEY,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const images = data.photos.map(photo => ({
          id: photo.id,
          url: photo.src.large,
          alt: photo.alt || query,
          photographer: photo.photographer,
          photographerUrl: photo.photographer_url,
        }));
        console.log('🖼️ Processed Pexels images:', images);
        return images;
      }
    }

    // Final fallback: return placeholder images with the query as alt text
    console.log('🔄 Using fallback placeholder images');
    return generatePlaceholderImages(query, count);

  } catch (error) {
    console.error('❌ Error fetching images:', error);
    // Return placeholder images on error
    return generatePlaceholderImages(query, count);
  }
};

// Generate placeholder images using a free image service
const generatePlaceholderImages = (query, count) => {
  console.log('🎨 Generating placeholder images for:', query);
  const images = [];
  const baseUrl = 'https://source.unsplash.com/random/800x600/?';
  
  for (let i = 0; i < count; i++) {
    images.push({
      id: `placeholder-${i}-${Date.now()}`,
      url: `${baseUrl}${encodeURIComponent(query)}&sig=${i}`,
      alt: `${query} - Image ${i + 1}`,
      photographer: 'Unsplash',
      photographerUrl: 'https://unsplash.com',
    });
  }
  
  console.log('🖼️ Generated placeholder images:', images);
  return images;
};

// Generate a search query based on mood parameters
export const generateImageQuery = (moodParams, keywords) => {
  const { energy, temperature, theme } = moodParams;
  
  // Build query based on theme
  let query = theme.toLowerCase();
  
  // Add energy-based modifiers
  if (energy > 70) {
    query += ' vibrant dynamic';
  } else if (energy < 30) {
    query += ' calm peaceful';
  }
  
  // Add temperature-based modifiers
  if (temperature > 70) {
    query += ' warm golden';
  } else if (temperature < 30) {
    query += ' cool blue';
  }
  
  // Add user keywords
  if (keywords.trim()) {
    query += ` ${keywords.trim()}`;
  }
  
  // Add aesthetic modifiers based on theme
  switch (theme) {
    case 'Nature':
      query += ' landscape natural';
      break;
    case 'Tech':
      query += ' technology futuristic';
      break;
    case 'Vintage':
      query += ' retro nostalgic';
      break;
    case 'Futuristic':
      query += ' sci-fi modern';
      break;
    default:
      query += ' aesthetic';
  }
  
  const finalQuery = query.trim();
  console.log('🔍 Generated image query:', finalQuery);
  return finalQuery;
}; 