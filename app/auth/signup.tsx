import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, Dimensions } from 'react-native';
import { useRouter, Link } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withDelay,
  withSequence,
  withRepeat,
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
import { Camera, User, Mail, Lock, BookOpen, Eye, EyeOff, UserPlus, Sparkles, Star, Award } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const FloatingElement = ({ delay, children, style }: any) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);
  const scale = useSharedValue(0.8);

  React.useEffect(() => {
    opacity.value = withDelay(delay, withSpring(1));
    scale.value = withDelay(delay, withSpring(1));
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-20, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
    rotate.value = withDelay(
      delay,
      withRepeat(
        withTiming(360, { duration: 12000, easing: Easing.linear }),
        -1,
        false
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
      { scale: scale.value }
    ],
  }));

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

export default function SignupScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { signup } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    subject: '',
    profilePhoto: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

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
        withTiming(1, { duration: 2500 }),
        withTiming(0.4, { duration: 2500 })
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
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'الاسم مطلوب';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }
    
    if (!formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'المادة مطلوبة';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setFormData(prev => ({ ...prev, profilePhoto: result.assets[0].uri }));
      }
    } catch (error) {
      Alert.alert('خطأ', 'فشل في اختيار الصورة');
    }
  };

  const handleSignup = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const success = await signup(
        {
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          profilePhoto: formData.profilePhoto,
        },
        formData.password
      );
      
      if (success) {
        router.replace('/(tabs)');
      } else {
        Alert.alert('خطأ', 'البريد الإلكتروني موجود بالفعل');
      }
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <Animated.View style={[styles.backgroundContainer, backgroundAnimatedStyle]}>
        <LinearGradient
          colors={['#f093fb', '#f5576c', '#4facfe']}
          style={styles.gradientBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Floating Elements */}
      <View style={styles.floatingElements}>
        <FloatingElement delay={1500} style={[styles.floatingIcon, { top: '12%', left: '8%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <UserPlus size={22} color="rgba(255,255,255,0.7)" />
          </View>
        </FloatingElement>
        
        <FloatingElement delay={2000} style={[styles.floatingIcon, { top: '20%', right: '12%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Star size={18} color="rgba(255,255,255,0.7)" />
          </View>
        </FloatingElement>
        
        <FloatingElement delay={2500} style={[styles.floatingIcon, { top: '75%', left: '10%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Award size={20} color="rgba(255,255,255,0.7)" />
          </View>
        </FloatingElement>
        
        <FloatingElement delay={3000} style={[styles.floatingIcon, { top: '85%', right: '8%' }]}>
          <View style={[styles.floatingIconContainer, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
            <Sparkles size={24} color="rgba(255,255,255,0.7)" />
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
            <Text style={styles.welcomeTitle}>انضم إلينا</Text>
            <Text style={styles.welcomeSubtitle}>أنشئ حسابك الجديد</Text>
          </Animated.View>
        </View>

        {/* Signup Form */}
        <Animated.View style={[styles.formContainer, cardAnimatedStyle]}>
          <BlurView intensity={40} style={styles.cardBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.85)']}
              style={styles.cardGradient}
            >
              <Animated.View style={formAnimatedStyle}>
                {/* Profile Photo */}
                <View style={styles.photoSection}>
                  <TouchableOpacity
                    style={styles.photoContainer}
                    onPress={pickImage}
                  >
                    <LinearGradient
                      colors={['rgba(249, 147, 251, 0.2)', 'rgba(79, 172, 254, 0.2)']}
                      style={styles.photoGradient}
                    >
                      {formData.profilePhoto ? (
                        <Image source={{ uri: formData.profilePhoto }} style={styles.photo} />
                      ) : (
                        <User size={40} color="rgba(249, 147, 251, 0.8)" />
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cameraButton}
                    onPress={pickImage}
                  >
                    <LinearGradient
                      colors={['#f093fb', '#f5576c']}
                      style={styles.cameraGradient}
                    >
                      <Camera size={16} color="#FFFFFF" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                {/* Name Input */}
                <View style={styles.inputGroup}>
                  <View style={styles.inputIconContainer}>
                    <User size={20} color="#f093fb" />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Input
                      label="الاسم الكامل"
                      value={formData.name}
                      onChangeText={(value) => updateField('name', value)}
                      placeholder="أحمد محمد"
                      error={errors.name}
                      style={styles.input}
                    />
                  </View>
                </View>

                {/* Email Input */}
                <View style={styles.inputGroup}>
                  <View style={styles.inputIconContainer}>
                    <Mail size={20} color="#f093fb" />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Input
                      label="البريد الإلكتروني"
                      value={formData.email}
                      onChangeText={(value) => updateField('email', value)}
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
                    <Lock size={20} color="#f093fb" />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Input
                      label="كلمة المرور"
                      value={formData.password}
                      onChangeText={(value) => updateField('password', value)}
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

                {/* Subject Input */}
                <View style={styles.inputGroup}>
                  <View style={styles.inputIconContainer}>
                    <BookOpen size={20} color="#f093fb" />
                  </View>
                  <View style={styles.inputWrapper}>
                    <Input
                      label="المادة"
                      value={formData.subject}
                      onChangeText={(value) => updateField('subject', value)}
                      placeholder="الرياضيات"
                      error={errors.subject}
                      style={styles.input}
                    />
                  </View>
                </View>

                {/* Signup Button */}
                <TouchableOpacity
                  style={styles.signupButton}
                  onPress={handleSignup}
                  disabled={loading}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#f093fb', '#f5576c']}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {loading ? (
                      <View style={styles.loadingContainer}>
                        <Text style={styles.buttonText}>جاري إنشاء الحساب...</Text>
                      </View>
                    ) : (
                      <View style={styles.buttonContent}>
                        <Text style={styles.buttonText}>إنشاء حساب</Text>
                        <UserPlus size={20} color="#FFFFFF" />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Login Link */}
                <View style={styles.loginContainer}>
                  <Text style={styles.loginText}>لديك حساب بالفعل؟ </Text>
                  <Link href="/auth/login" asChild>
                    <TouchableOpacity>
                      <Text style={styles.loginLink}>تسجيل الدخول</Text>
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
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  scrollView: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  logoGlow: {
    position: 'absolute',
    top: -25,
    left: -25,
    right: -25,
    bottom: -25,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.25)',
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
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
    elevation: 15,
  },
  logoText: {
    color: '#f093fb',
    fontSize: 36,
    fontWeight: 'bold',
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  welcomeSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: FontSize.lg,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  formContainer: {
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.35,
    shadowRadius: 35,
    elevation: 25,
  },
  cardBlur: {
    borderRadius: 28,
  },
  cardGradient: {
    padding: 28,
    borderRadius: 28,
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 32,
    position: 'relative',
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(249, 147, 251, 0.3)',
  },
  photoGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 5,
    right: '25%',
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#f093fb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  cameraGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  inputIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(249, 147, 251, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: 'rgba(249, 147, 251, 0.2)',
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
  },
  input: {
    backgroundColor: 'rgba(248, 250, 252, 0.9)',
    borderColor: 'rgba(249, 147, 251, 0.2)',
    borderRadius: 18,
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
  signupButton: {
    marginTop: 20,
    marginBottom: 24,
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#f093fb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  buttonGradient: {
    paddingVertical: 20,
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
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: FontSize.md,
    color: '#6B7280',
  },
  loginLink: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: '#f093fb',
  },
});