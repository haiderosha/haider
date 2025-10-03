import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { useRouter, Link } from 'expo-router';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withDelay, 
  withSequence,
  withRepeat,
  interpolate,
  withTiming,
  Easing
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { Mail, Lock, Eye, EyeOff, Sparkles, ArrowRight, Shield } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const FloatingElement = ({ delay, children, style }: any) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);

  React.useEffect(() => {
    opacity.value = withDelay(delay, withSpring(1));
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-15, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
    rotate.value = withDelay(
      delay,
      withRepeat(
        withTiming(360, { duration: 10000, easing: Easing.linear }),
        -1,
        false
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` }
    ],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

export default function LoginScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { login } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{email?: string; password?: string}>({});

  // Animations
  const backgroundOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0);
  const logoGlow = useSharedValue(0);
  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(100);
  const titleOpacity = useSharedValue(0);
  const formOpacity = useSharedValue(0);

  React.useEffect(() => {
    // Background animation
    backgroundOpacity.value = withTiming(1, { duration: 1000 });
    
    // Logo entrance with glow effect
    logoScale.value = withDelay(300, withSpring(1, { damping: 8, stiffness: 100 }));
    logoGlow.value = withDelay(500, withRepeat(
      withSequence(
        withTiming(1, { duration: 2000 }),
        withTiming(0.3, { duration: 2000 })
      ),
      -1,
      true
    ));
    
    // Card slide up
    cardOpacity.value = withDelay(600, withSpring(1));
    cardTranslateY.value = withDelay(600, withSpring(0));
    
    // Title fade in
    titleOpacity.value = withDelay(800, withSpring(1));
    
    // Form elements fade in
    formOpacity.value = withDelay(1000, withSpring(1));
  }, []);

  const backgroundAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backgroundOpacity.value,
  }));

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const logoGlowStyle = useAnimatedStyle(() => ({
    opacity: logoGlow.value,
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
  }));

  const formAnimatedStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
  }));

  const validateForm = () => {
    const newErrors: {email?: string; password?: string} = {};
    
    if (!email) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }
    
    if (!password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        router.replace('/(tabs)');
      } else {
        Alert.alert('خطأ', 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
      }
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <Animated.View style={[styles.backgroundContainer, backgroundAnimatedStyle]}>
        <LinearGradient
          colors={['#667eea', '#764ba2', '#f093fb']}
          style={styles.gradientBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Floating Elements */}
      <View style={styles.floatingElements}>
        <FloatingElement delay={1500} style={[styles.floatingIcon, { top: '15%', left: '10%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Shield size={24} color="rgba(255,255,255,0.6)" />
          </View>
        </FloatingElement>
        
        <FloatingElement delay={2000} style={[styles.floatingIcon, { top: '25%', right: '15%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Mail size={20} color="rgba(255,255,255,0.6)" />
          </View>
        </FloatingElement>
        
        <FloatingElement delay={2500} style={[styles.floatingIcon, { top: '70%', left: '5%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Lock size={18} color="rgba(255,255,255,0.6)" />
          </View>
        </FloatingElement>
        
        <FloatingElement delay={3000} style={[styles.floatingIcon, { top: '80%', right: '10%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
            <Sparkles size={22} color="rgba(255,255,255,0.6)" />
          </View>
        </FloatingElement>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo Section */}
        <View style={styles.logoSection}>
          <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
            <Animated.View style={[styles.logoGlow, logoGlowStyle]} />
            <BlurView intensity={20} style={styles.logoBlur}>
              <LinearGradient
                colors={['#ffffff', '#f8fafc']}
                style={styles.logoGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={styles.logoText}>CP</Text>
              </LinearGradient>
            </BlurView>
          </Animated.View>
          
          <Animated.View style={titleAnimatedStyle}>
            <Text style={styles.welcomeTitle}>مرحباً بعودتك</Text>
            <Text style={styles.welcomeSubtitle}>سجل دخولك للمتابعة</Text>
          </Animated.View>
        </View>

        {/* Login Form */}
        <Animated.View style={[styles.formContainer, cardAnimatedStyle]}>
          <BlurView intensity={40} style={styles.cardBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
              style={styles.cardGradient}
            >
              <Animated.View style={formAnimatedStyle}>
                {/* Email Input */}
                <View style={styles.inputGroup}>
                  <View style={styles.inputIconContainer}>
                    <Mail size={20} color={colors.primary} />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Input
                      label="البريد الإلكتروني"
                      value={email}
                      onChangeText={setEmail}
                      placeholder="teacher@example.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      error={errors.email}
                      style={styles.input}
                    />
                  </View>
                </View>

                {/* Password Input */}
                <View style={styles.inputGroup}>
                  <View style={styles.inputIconContainer}>
                    <Lock size={20} color={colors.primary} />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Input
                      label="كلمة المرور"
                      value={password}
                      onChangeText={setPassword}
                      placeholder="••••••••"
                      secureTextEntry={!showPassword}
                      error={errors.password}
                      style={styles.input}
                    />
                    <TouchableOpacity
                      style={styles.passwordToggle}
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff size={20} color={colors.textLight} />
                      ) : (
                        <Eye size={20} color={colors.textLight} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Login Button */}
                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={handleLogin}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {loading ? (
                      <View style={styles.loadingContainer}>
                        <Text style={styles.buttonText}>جاري تسجيل الدخول...</Text>
                      </View>
                    ) : (
                      <View style={styles.buttonContent}>
                        <Text style={styles.buttonText}>تسجيل الدخول</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Signup Link */}
                <View style={styles.signupContainer}>
                  <Text style={styles.signupText}>ليس لديك حساب؟ </Text>
                  <Link href="/auth/signup" asChild>
                    <TouchableOpacity>
                      <Text style={styles.signupLink}>إنشاء حساب جديد</Text>
                    </TouchableOpacity>
                  </Link>
                </View>
              </Animated.View>
            </LinearGradient>
          </BlurView>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gradientBackground: {
    flex: 1,
  },
  floatingElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  floatingIcon: {
    position: 'absolute',
  },
  floatingIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  scrollView: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 80,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 30,
  },
  logoGlow: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.3)',
    zIndex: -1,
  },
  logoBlur: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    color: '#667eea',
    fontSize: 36,
    fontWeight: 'bold',
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  welcomeSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: FontSize.lg,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  formContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
  },
  cardBlur: {
    borderRadius: 24,
  },
  cardGradient: {
    padding: 32,
    borderRadius: 24,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  inputIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 24,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
  },
  input: {
    backgroundColor: 'rgba(248, 250, 252, 0.8)',
    borderColor: 'rgba(102, 126, 234, 0.2)',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: FontSize.md,
    textAlign: 'right',
  },
  passwordToggle: {
    position: 'absolute',
    left: 16,
    top: 40,
    padding: 8,
  },
  loginButton: {
    marginTop: 16,
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginRight: 12,
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: FontSize.md,
    color: '#6B7280',
  },
  signupLink: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: '#667eea',
  },
});