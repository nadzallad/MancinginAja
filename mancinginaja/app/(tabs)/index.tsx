import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';

// Import assets dengan path yang benar berdasarkan struktur file
const assets = {
  // Gambar slider info - SEMUA ADA
  info1: require('../../assets/images/informasiumum1.png'),
  info2: require('../../assets/images/informasiumum2.png'),
  info3: require('../../assets/images/informasiumum3.png'),
  
  // Feature images
  tempatFoto: require('../../assets/images/pemancingan.jpeg'), // Ganti dengan gambar tempat yang ADA
  
  // Tentang kami images - sesuaikan dengan yang ADA
  tentang1: require('../../assets/images/pertama.png'), // ADA
  tentang2: require('../../assets/images/chat.png'), // ADA
  tentang3: require('../../assets/images/fitur.jpg'), // ADA
  tentang4: require('../../assets/images/komunitas.png'), // ADA
  tentang5: require('../../assets/images/aman.png'), // ADA
};

// Fallback ke URL online jika assets tidak ditemukan
const fallbackImages = {
  info1: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&auto=format&fit=crop',
  info2: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop',
  info3: 'https://images.unsplash.com/photo-1579965308827-8dd2275731b5?w=800&auto=format&fit=crop',
  alatFoto: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=800&auto=format&fit=crop',
  tempatFoto: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&auto=format&fit=crop',
  tentang1: 'https://cdn-icons-png.flaticon.com/512/3062/3062635.png',
  tentang2: 'https://cdn-icons-png.flaticon.com/512/2462/2462719.png',
  tentang3: 'https://cdn-icons-png.flaticon.com/512/1995/1995515.png',
  tentang4: 'https://cdn-icons-png.flaticon.com/512/1077/1077114.png',
  tentang5: 'https://cdn-icons-png.flaticon.com/512/1828/1828884.png',
};

const API_KEY = 'a60fafb7036e4ce4d5a0f95daefa20aa';
const CITY = 'Bandung';

// Tipe data untuk cuaca
interface WeatherData {
  temp: number;
  description: string;
  wind: number;
  icon: string;
  humidity: number;
  feelsLike: number;
}

interface ForecastData {
  day: string;
  temp: number;
  desc: string;
  icon: string;
}

interface FishingCondition {
  text: string;
  color: string;
  bgColor: string;
}

// Helper function untuk mendapatkan gambar dengan error handling yang lebih baik
const getImageSource = (localAsset: any, fallbackUrl: string) => {
  try {
    // Cek jika localAsset ada
    if (localAsset !== undefined && localAsset !== null) {
      return localAsset;
    }
    return { uri: fallbackUrl };
  } catch (error) {
    console.log('Using fallback image:', fallbackUrl);
    return { uri: fallbackUrl };
  }
};

export default function Beranda() {
  const slideInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(true);

  //Slider images dengan fallback
  const infoFotos = [
    getImageSource(assets.info1, fallbackImages.info1),
    getImageSource(assets.info2, fallbackImages.info2),
    getImageSource(assets.info3, fallbackImages.info3),
  ];

  const tentangData = [
    { 
      id: '1', 
      image: getImageSource(assets.tentang1, fallbackImages.tentang1), 
      text: 'Website booking tempat pemancingan dan sewa alat pancing pertama di Bandung.' 
    },
    { 
      id: '2', 
      image: getImageSource(assets.tentang2, fallbackImages.tentang2), 
      text: 'Melayani chat customer selama 24/7 dengan ramah.' 
    },
    { 
      id: '3', 
      image: getImageSource(assets.tentang3, fallbackImages.tentang3), 
      text: 'Menyediakan berbagai fitur yang membantu pemula dalam hal pemancingan.' 
    },
    { 
      id: '4', 
      image: getImageSource(assets.tentang4, fallbackImages.tentang4), 
      text: 'Menghubungkan para pemancing melalui komunitas untuk berbagi pengalaman dan tips memancing.' 
    },
    { 
      id: '5', 
      image: getImageSource(assets.tentang5, fallbackImages.tentang5), 
      text: 'Transaksi cepat dan aman dengan berbagai metode pembayaran terpercaya.' 
    },
  ];

  //Feature images dengan fallback
  const tempatFoto = getImageSource(assets.tempatFoto, fallbackImages.tempatFoto);

  const goToBooking = () => {
    router.push('/(tabs)/pilihTempat');
  };

  //Slider functions
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % infoFotos.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + infoFotos.length) % infoFotos.length);
  };

  //Fetch weather data
  const fetchWeather = async () => {
    try{
      setWeatherLoading(true);
      
      //Current weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${CITY}&units=metric&lang=id&appid=${API_KEY}`
      );
      
      if (!weatherRes.ok){
        throw new Error(`HTTP ${weatherRes.status}`);
      }
      
      const weatherData = await weatherRes.json();
      
      if (weatherData.cod === 200){
        setWeather({
          temp: Math.round(weatherData.main.temp),
          description: weatherData.weather[0].description,
          wind: weatherData.wind.speed,
          icon: weatherData.weather[0].icon,
          humidity: weatherData.main.humidity,
          feelsLike: Math.round(weatherData.main.feels_like),
        });
      }

      //Forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${CITY}&units=metric&lang=id&appid=${API_KEY}`
      );
      
      if (!forecastRes.ok){
        throw new Error(`HTTP ${forecastRes.status}`);
      }
      
      const forecastData = await forecastRes.json();
      
      if (forecastData.list){
        const dailyForecasts: ForecastData[] = forecastData.list
          .filter((_: any, index: number) => index % 8 === 0)
          .slice(0, 5)
          .map((item: any) => ({
            day: new Date(item.dt * 1000).toLocaleDateString('id-ID', { weekday: 'short' }),
            temp: Math.round(item.main.temp),
            desc: item.weather[0].description,
            icon: item.weather[0].icon,
          }));
        
        setForecast(dailyForecasts);
      }
    }catch (error){
      console.error('Error fetching weather:', error);
      // Fallback data
      setWeather({
        temp: 24,
        description: 'Cerah Berawan',
        wind: 2.5,
        icon: '02d',
        humidity: 65,
        feelsLike: 26,
      });
      
      setForecast([
        { day: 'Sen', temp: 24, desc: 'Cerah', icon: '01d' },
        { day: 'Sel', temp: 23, desc: 'Hujan Ringan', icon: '10d' },
        { day: 'Rab', temp: 25, desc: 'Berawan', icon: '03d' },
        { day: 'Kam', temp: 26, desc: 'Cerah', icon: '01d' },
        { day: 'Jum', temp: 24, desc: 'Berawan', icon: '02d' },
      ]);
    }finally{
      setWeatherLoading(false);
    }
  };

  //Setup auto slide
  useEffect(() => {
    slideInterval.current = setInterval(nextSlide, 4000);
    
    return () => {
      if (slideInterval.current) {
        clearInterval(slideInterval.current);
      }
    };
  }, []);

  //Fetch initial weather data
  useEffect(() => {
    fetchWeather();
  }, []);

  const getWeatherIcon = (iconCode: string) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  const getFishingCondition = (weatherData: WeatherData | null): FishingCondition => {
    if (!weatherData) return { text: '', color: '#666', bgColor: '#F8F9FA' };
    
    const desc = weatherData.description.toLowerCase();
    const temp = weatherData.temp;
    const wind = weatherData.wind;
    
    if (desc.includes('hujan') || desc.includes('rain')) {
      return { 
        text: '💧 Kurang ideal untuk memancing', 
        color: '#FF6B6B',
        bgColor: '#FFEBEE'
      };
    } else if (wind > 5) {
      return { 
        text: '💨 Angin kencang, pilih spot terlindung', 
        color: '#FFA726',
        bgColor: '#FFF3E0'
      };
    } else if (temp >= 25 && temp <= 30 && !desc.includes('hujan')) {
      return { 
        text: '🎣 Kondisi perfect untuk memancing!', 
        color: '#4CAF50',
        bgColor: '#E8F5E9'
      };
    } else {
      return { 
        text: '👍 Cukup baik untuk memancing', 
        color: '#2196F3',
        bgColor: '#E3F2FD'
      };
    }
  };

  const fishingCondition = getFishingCondition(weather);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header / Slider */}
        <View style={styles.sliderContainer}>
          <Image
            source={infoFotos[currentSlide]}
            style={styles.sliderImage}
            resizeMode="cover"
            onError={() => console.log('Error loading slider image')}
          />
          
          <View style={styles.sliderOverlay}>
            <TouchableOpacity style={styles.navButton} onPress={prevSlide}>
              <Text style={styles.navButtonText}>❮</Text>
            </TouchableOpacity>
            
            <View style={styles.dotsContainer}>
              {infoFotos.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentSlide ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>
            
            <TouchableOpacity style={styles.navButton} onPress={nextSlide}>
              <Text style={styles.navButtonText}>❯</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Fitur Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Layanan Kami</Text>

          {/* Reservasi Tempat */}
          <TouchableOpacity style={styles.featureCard} onPress={goToBooking}>
            <Image 
              source={tempatFoto} 
              style={styles.featureImage} 
              resizeMode="cover"
              onError={() => console.log('Error loading tempat foto')}
            />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Reservasi Tempat Mancing</Text>
              <Text style={styles.featureDescription}>
                Pesan tempat mancing favoritmu langsung dari aplikasi, tanpa antre di lokasi.
              </Text>
              <View style={styles.actionButton}>
                <Text style={styles.actionButtonText}>Pilih Tempat</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Informasi Cuaca */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Cuaca untuk Memancing</Text>
          
          {weatherLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Memuat data cuaca...</Text>
            </View>
          ) : weather ? (
            <View style={styles.weatherCard}>
              <View style={styles.weatherHeader}>
                <Image
                  source={{ uri: getWeatherIcon(weather.icon) }}
                  style={styles.weatherIcon}
                  onError={() => console.log('Error loading weather icon')}
                />
                <View style={styles.weatherMain}>
                  <Text style={styles.temperature}>{weather.temp}°C</Text>
                  <Text style={styles.weatherDesc}>
                    {weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
                  </Text>
                  <Text style={styles.location}>{CITY}</Text>
                </View>
              </View>

              {/* Fishing Condition */}
              {fishingCondition.text ? (
                <View style={[styles.fishingCondition, { backgroundColor: fishingCondition.bgColor }]}>
                  <Text style={[styles.fishingConditionText, { color: fishingCondition.color }]}>
                    {fishingCondition.text}
                  </Text>
                </View>
              ) : null}

              <View style={styles.weatherDetails}>
                <View style={styles.weatherDetailItem}>
                  <Text style={styles.detailIcon}>💧</Text>
                  <Text style={styles.detailValue}>{weather.humidity}%</Text>
                  <Text style={styles.detailLabel}>Kelembaban</Text>
                </View>
                
                <View style={styles.weatherDetailItem}>
                  <Text style={styles.detailIcon}>💨</Text>
                  <Text style={styles.detailValue}>{weather.wind} m/s</Text>
                  <Text style={styles.detailLabel}>Angin</Text>
                </View>
                
                <View style={styles.weatherDetailItem}>
                  <Text style={styles.detailIcon}>🌡️</Text>
                  <Text style={styles.detailValue}>{weather.feelsLike}°C</Text>
                  <Text style={styles.detailLabel}>Terasa</Text>
                </View>
              </View>

              {/* 5-Day Forecast */}
              {forecast.length > 0 && (
                <>
                  <Text style={styles.forecastTitle}>Ramalan 5 Hari</Text>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    style={styles.forecastScroll}
                  >
                    {forecast.map((day, index) => (
                      <View key={index} style={styles.forecastDay}>
                        <Text style={styles.forecastDayName}>{day.day}</Text>
                        <Image
                          source={{ uri: getWeatherIcon(day.icon) }}
                          style={styles.forecastIcon}
                          onError={() => console.log('Error loading forecast icon')}
                        />
                        <Text style={styles.forecastTemp}>{day.temp}°C</Text>
                        <Text style={styles.forecastDesc} numberOfLines={2}>
                          {day.desc}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </>
              )}
            </View>
          ) : (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Gagal memuat data cuaca</Text>
              <TouchableOpacity style={styles.retryButton} onPress={fetchWeather}>
                <Text style={styles.retryButtonText}>Coba Lagi</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Tentang Kami */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tentang Kami</Text>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.aboutScroll}
          >
            {tentangData.map((item) => (
              <View key={item.id} style={styles.aboutCard}>
                <Image 
                  source={item.image} 
                  style={styles.aboutImage} 
                  resizeMode="contain"
                  onError={() => console.log('Error loading about image', item.id)}
                />
                <Text style={styles.aboutText}>{item.text}</Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  container: {
    flex: 1,
  },
  sliderContainer: {
    height: 250,
    position: 'relative',
  },
  sliderImage: {
    width: '100%',
    height: '100%',
  },
  sliderOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    
  },
  navButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    backgroundColor: "#283593",
  },
  inactiveDot: {
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  featureCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  featureImage: {
    width: '100%',
    height: 160,
  },
  featureContent: {
    padding: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  actionButton: {
    backgroundColor: "#283593",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  weatherCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  weatherIcon: {
    width: 80,
    height: 80,
  },
  weatherMain: {
    marginLeft: 16,
    flex: 1,
  },
  temperature: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  weatherDesc: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  location: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  fishingCondition: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  fishingConditionText: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  weatherDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  weatherDetailItem: {
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  forecastTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  forecastScroll: {
    flexDirection: 'row',
  },
  forecastDay: {
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    minWidth: 100,
  },
  forecastDayName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  forecastIcon: {
    width: 40,
    height: 40,
    marginVertical: 8,
  },
  forecastTemp: {
    fontSize: 16,
    fontWeight: 'bold',
    color: "#283593",
    marginBottom: 4,
  },
  forecastDesc: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#283593",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  aboutScroll: {
    flexDirection: 'row',
  },
  aboutCard: {
    width: 200,
    backgroundColor: 'white',
    borderRadius: 12,
    marginRight: 12,
    padding: 16,
    alignItems: 'center',
  },
  aboutImage: {
    width: 60,
    height: 60,
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 12,
    color: '#333',
    lineHeight: 16,
    textAlign: 'center',
  },
  spacer: {
    height: 20,
  },
});