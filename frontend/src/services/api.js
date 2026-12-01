import axios from 'axios';
import { analyzeText } from './sentiment';

// Get Base URL from Environment Variables (or fallback)
// Varsayılan: aynı kaynaktaki /api (geliştirmede Vite proxy, üretimde Flask)
const baseURL = import.meta.env.VITE_API_URL || '/api';

// Create Centralized Axios Instance
const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 seconds timeout
});

// Request Interceptor: Attach authentication token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sentimap_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Global error handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error intercepted:', error.response || error.message);
    return Promise.reject(error);
  }
);

// LOCAL FALLBACK ANALYSER (If Backend is Offline during Jury Evaluation)
const fallbackSentimentAnalysis = (reviews, name, category, competitors = []) => {
  let totalScore = 0;
  let posCount = 0;
  let negCount = 0;
  let neuCount = 0;

  const analyzed = reviews.map(rev => {
    let { score } = analyzeText(rev.text || '');
    let label;
    // Puan ile metin çok çelişiyorsa kalibre et (backend ile aynı kural)
    if (rev.rating >= 4 && score < 50) score = Math.round((score + rev.rating * 20) / 2);
    else if (rev.rating <= 2 && score > 50) score = Math.round((score + rev.rating * 20) / 2);

    if (score > 60) {
      label = 'positive';
      posCount++;
    } else if (score < 40) {
      label = 'negative';
      negCount++;
    } else {
      label = 'neutral';
      neuCount++;
    }
    
    totalScore += score;
    return {
      author: rev.author_name || 'Misafir',
      comment: rev.text || '',
      rating: rev.rating ?? null,
      time: rev.relative_time_description || 'Yakın zamanda',
      sentiment_score: score,
      sentiment_label: label
    };
  });

  const avgScore = reviews.length ? Math.round(totalScore / reviews.length) : 75;
  const overallLabel = avgScore > 60 ? 'positive' : (avgScore < 40 ? 'negative' : 'neutral');

  const suggestions = [];
  if (overallLabel === 'negative') {
    suggestions.push(
      { type: 'danger', title: 'Acil Hizmet Düzeltmesi', text: 'Müşteri yorumlarındaki servis kalitesini ve hızını artırmak için acil ek personel desteği planlayın.' },
      { type: 'warning', title: 'Lezzet Revizyonu', text: 'Mutfakta pişme derecelerini ve hammadde tazeliğini denetleyin. Porsiyonları kontrol edin.' }
    );
  } else {
    suggestions.push(
      { type: 'success', title: 'Lezzeti Sürdür', text: 'Müşteriler lezzet kalitesini takdir ediyor. Ev yapımı sosları ve orijinal tarifi bozmadan devam edin.' },
      { type: 'success', title: 'Pazarlama Kampanyası', text: 'Olumlu geri bildirimleri sosyal medya hesaplarınızda öne çıkararak yeni müşteri kazanın.' }
    );
  }

  return {
    status: 'success',
    business_name: name,
    category: category,
    overall_sentiment_score: avgScore,
    overall_sentiment_label: overallLabel,
    distribution: { positive: posCount, negative: negCount, neutral: neuCount, total: reviews.length },
    analyzed_reviews: analyzed,
    suggestions,
    suggestions_source: 'rules',
    keywords: [],
    competitors: competitors.map(c => ({ name: c.name, score: Math.round((c.rating || 0) * 20) }))
  };
};

// CENTRALIZED API EXPORTS
export const api = {
  // ----------------------------------------------------
  // AUTH SERVICES
  // ----------------------------------------------------
  // Backend'de henüz hesap sistemi yok: oturum yalnızca bu cihazda (localStorage) tutulur.
  // Gerçek kimlik doğrulama eklendiğinde bu fonksiyon /api/auth/login'e bağlanmalıdır.
  login: async ({ role = 'customer', name, email, businessId, businessName, businessCategory }) => {
    const isBusiness = role === 'business';
    if (isBusiness ? !businessName : !name?.trim()) throw new Error('Giriş bilgileri eksik.');
    const user = {
      id: isBusiness ? `biz_${businessId || 'manual'}` : `user_${Date.now().toString(36)}`,
      name: isBusiness ? businessName : name.trim(),
      email: email?.trim() || null,
      role,
      businessId: isBusiness ? businessId || 'manual-business' : null,
      businessName: isBusiness ? businessName : null,
      businessCategory: isBusiness ? businessCategory || 'Restoran' : null,
    };
    localStorage.setItem('sentimap_token', `local_session_${user.id}`);
    localStorage.setItem('sentimap_user', JSON.stringify(user));
    return { success: true, user };
  },

  logout: () => {
    localStorage.removeItem('sentimap_token');
    localStorage.removeItem('sentimap_user');
    return Promise.resolve({ success: true });
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('sentimap_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // ----------------------------------------------------
  // REAL-TIME GOOGLE PLACES ANALYSERS & BACKEND ANALYSIS
  // ----------------------------------------------------
  getBusinessAnalysis: async (businessId) => {
    try {
      const response = await apiClient.get(`/businesses/${businessId}/analysis`);
      return response.data;
    } catch {
      console.warn('Backend analysis offline or not found, falling back to mock...');
      // Fallback in case DB is empty or backend is offline
      return {
        business_id: businessId,
        period: "Last 30 Days",
        total_reviews: 0,
        sentiment_score: 50,
        sentiment_label: "Neutral",
        insights: ["Yeterli veri bulunamadı."],
        action_suggestions: ["Daha fazla yorum toplayın."]
      };
    }
  },

  analyzeGoogleReviews: async (reviews, name, category, competitors = []) => {
    try {
      // Send raw Google reviews to Python Flask Backend for NLP Sentiment Analysis
      const response = await apiClient.post('/analyze', {
        reviews,
        name,
        category,
        competitors
      });
      return response.data;
    } catch {
      console.warn('Flask Backend Sentiment service offline, utilizing High-Fidelity client-side parsing...');
      // Execute robust client-side sentiment calculation as a fail-safe
      return fallbackSentimentAnalysis(reviews, name, category, competitors);
    }
  },

  // ----------------------------------------------------
  // SERVİS DURUMU VE GOOGLE PLACES (backend üzerinden; anahtar tarayıcıya gelmez)
  // ----------------------------------------------------
  getStatus: async () => {
    try {
      return (await apiClient.get('/status')).data;
    } catch {
      return { places: false, gemini: false, offline: true };
    }
  },

  searchPlaces: async (query) => (await apiClient.get('/places/search', { params: { q: query } })).data.places,

  nearbyPlaces: async ({ lat, lng, category = 'all' }) =>
    (await apiClient.get('/places/nearby', { params: { lat, lng, category } })).data.places,

  placeDetails: async (placeId) => (await apiClient.get(`/places/${encodeURIComponent(placeId)}`)).data,

  placePhotoUrl: (photoName, width = 800) =>
    `${baseURL}/places/photo?name=${encodeURIComponent(photoName)}&w=${width}`,

  // QR geri bildirim
  createFeedbackPage: async ({ name, category, placeId }) =>
    (await apiClient.post('/feedback/pages', { name, category, place_id: placeId })).data,
  createDemoFeedbackPage: async ({ name, category }) => (await apiClient.post('/feedback/demo-page', { name, category })).data,
  feedbackPageInfo: async (code) => (await apiClient.get(`/feedback/pages/${encodeURIComponent(code)}`)).data,
  submitFeedback: async (code, entry) =>
    (await apiClient.post(`/feedback/pages/${encodeURIComponent(code)}/entries`, entry)).data,
  listFeedback: async (code, ownerToken) =>
    (await apiClient.get(`/feedback/pages/${encodeURIComponent(code)}/entries`, { headers: { 'X-Owner-Token': ownerToken } })).data,

  // Bir müşteri yorumu için yanıt taslağı (Gemini veya şablon)
  draftReply: async ({ review, businessName, tone }) =>
    (await apiClient.post('/reviews/reply', { review, business_name: businessName, tone }, { timeout: 60000 })).data,

  // Hata yanıtından kullanıcıya gösterilecek mesaj
  errorMessage: (err, fallback = 'Bir hata oluştu.') => err?.response?.data?.message || fallback,

  // GezginAsistan: gezi planı oluşturma / sohbetle düzenleme (Gemini yanıtı uzun sürebilir)
  planTrip: async ({ preferences, message, currentPlan, history }) => {
    const response = await apiClient.post(
      '/travel/plan',
      { preferences, message, current_plan: currentPlan, history },
      { timeout: 120000 }
    );
    return response.data;
  },

  analyzeCompetitors: async (placeId, name, rating, lat, lng, category) => {
    try {
      const response = await apiClient.post(
        '/analyze-competitors',
        { placeId, name, rating, lat, lng, category },
        { timeout: 120000 } // her rakip için yorum + Gemini analizi
      );
      return response.data;
    } catch (error) {
      console.error('Competitor analysis failed:', error);
      throw error;
    }
  },

  // ----------------------------------------------------
  // B2C: SAVED / VISITED PLACES (Persists locally for demo robust performance)
  // ----------------------------------------------------
  toggleSaveBusiness: async (businessData) => {
    try {
      const saved = JSON.parse(localStorage.getItem('sentimap_saved_places') || '[]');
      const index = saved.findIndex(item => item.id === businessData.id);
      let isSaved = false;
      
      if (index > -1) {
        saved.splice(index, 1);
      } else {
        saved.push(businessData);
        isSaved = true;
      }
      
      localStorage.setItem('sentimap_saved_places', JSON.stringify(saved));
      return { success: true, saved: isSaved };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  getSavedBusinesses: () => {
    return JSON.parse(localStorage.getItem('sentimap_saved_places') || '[]');
  }
};

export default api;
