import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withDelay, 
  withSequence,
  withRepeat,
  interpolate,
  runOnJS,
  withTiming,
  Easing
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage, Language } from '@/contexts/LanguageContext';
import { Button } from '@/components/Button';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { GraduationCap, Users, Calendar, ChartBar as BarChart3, Sparkles, ArrowRight, Globe } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const FloatingIcon = ({ icon: Icon, delay, color, size = 24 }: any) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withSpring(1));
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-20, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
    rotate.value = withDelay(
      delay,
      withRepeat(
        withTiming(360, { duration: 8000, easing: Easing.linear }),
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
    <Animated.View style={animatedStyle}>
      <Icon size={size} color={color} />
    </Animated.View>
  );
};

const PulsingDot = ({ delay, color }: any) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1000 }),
          withTiming(1.5, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        true
      )
    );
    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1000 }),
          withTiming(0.3, { duration: 1000 }),
          withTiming(0.8, { duration: 1000 })
        ),
        -1,
        true
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.pulsingDot, { backgroundColor: color }, animatedStyle]} />
  );
};

export default function OnboardingScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  
  const [currentStep, setCurrentStep] = useState(0);
  
  // Main animations
  const backgroundOpacity = useSharedValue(0);
  const languageToggleOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0);
  const logoRotate = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(50);
  const subtitleOpacity = useSharedValue(0);
  const subtitleTranslateX = useSharedValue(-100);
  const descriptionOpacity = useSharedValue(0);
  const featuresOpacity = useSharedValue(0);
  const buttonOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(0.8);
  
  // Particle animations
  const particle1 = useSharedValue(0);
  const particle2 = useSharedValue(0);
  const particle3 = useSharedValue(0);

  const features = [
    { icon: Users, text: language === 'ar' ? 'إدارة الطلاب' : 'Student Management', color: colors.primary },
    { icon: GraduationCap, text: language === 'ar' ? 'تتبع الدرجات' : 'Grade Tracking', color: colors.secondary },
    { icon: Calendar, text: language === 'ar' ? 'تسجيل الحضور' : 'Attendance Recording', color: colors.accent },
    { icon: BarChart3, text: language === 'ar' ? 'التقارير والإحصائيات' : 'Reports & Analytics', color: colors.success },
  ];

  useEffect(() => {
    // Start the animation sequence
    startAnimationSequence();
  }, []);

  const startAnimationSequence = () => {
    // Background fade in
    backgroundOpacity.value = withTiming(1, { duration: 1000 });
    
    // Language toggle fade in
    languageToggleOpacity.value = withDelay(300, withSpring(1));
    
    // Logo entrance with bounce and rotation
    logoScale.value = withDelay(500, withSpring(1, { damping: 8, stiffness: 100 }));
    logoRotate.value = withDelay(500, withSpring(360, { duration: 1500 }));
    
    // Title slide up
    titleOpacity.value = withDelay(1000, withSpring(1));
    titleTranslateY.value = withDelay(1000, withSpring(0));
    
    // Subtitle slide from left
    subtitleOpacity.value = withDelay(1300, withSpring(1));
    subtitleTranslateX.value = withDelay(1300, withSpring(0));
    
    // Description fade in
    descriptionOpacity.value = withDelay(1600, withSpring(1));
    
    // Features animate in sequence
    featuresOpacity.value = withDelay(1900, withSpring(1));
    
    // Button entrance
    buttonOpacity.value = withDelay(2200, withSpring(1));
    buttonScale.value = withDelay(2200, withSpring(1));
    
    // Particle animations
    particle1.value = withDelay(2500, withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    ));
    particle2.value = withDelay(3000, withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    ));
    particle3.value = withDelay(3500, withRepeat(
      withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    ));
  };

  const backgroundAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backgroundOpacity.value,
  }));

  const languageToggleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: languageToggleOpacity.value,
  }));

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` }
    ],
  }));

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleTranslateY.value }],
  }));

  const subtitleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateX: subtitleTranslateX.value }],
  }));

  const descriptionAnimatedStyle = useAnimatedStyle(() => ({
    opacity: descriptionOpacity.value,
  }));

  const featuresAnimatedStyle = useAnimatedStyle(() => ({
    opacity: featuresOpacity.value,
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [{ scale: buttonScale.value }],
  }));

  const particle1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(particle1.value, [0, 1], [0, 100]) },
      { translateY: interpolate(particle1.value, [0, 1], [0, -150]) },
    ],
    opacity: interpolate(particle1.value, [0, 0.5, 1], [0, 1, 0]),
  }));

  const particle2Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(particle2.value, [0, 1], [0, -80]) },
      { translateY: interpolate(particle2.value, [0, 1], [0, -200]) },
    ],
    opacity: interpolate(particle2.value, [0, 0.5, 1], [0, 1, 0]),
  }));

  const particle3Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(particle3.value, [0, 1], [0, 60]) },
      { translateY: interpolate(particle3.value, [0, 1], [0, -100]) },
    ],
    opacity: interpolate(particle3.value, [0, 0.5, 1], [0, 1, 0]),
  }));

  const handleLanguageToggle = () => {
    const newLanguage: Language = language === 'en' ? 'ar' : 'en';
    setLanguage(newLanguage);
  };

  const handleGetStarted = async () => {
    // Button press animation
    buttonScale.value = withSequence(
      withTiming(0.95, { duration: 100 }),
      withTiming(1, { duration: 100 })
    );
    
    try {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      router.replace('/auth/login');
    } catch (error) {
      console.error('Error saving onboarding status:', error);
      router.replace('/auth/login');
    }
  };

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <Animated.View style={[styles.backgroundContainer, backgroundAnimatedStyle]}>
        <LinearGradient
          colors={[colors.primary + '20', colors.secondary + '30', colors.accent + '20']}
          style={styles.gradientBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Floating Background Elements */}
      <View style={styles.floatingElements}>
        <View style={[styles.floatingIcon, { top: '15%', left: '10%' }]}>
          <FloatingIcon icon={Users} delay={2000} color={colors.primary + '60'} size={32} />
        </View>
        <View style={[styles.floatingIcon, { top: '25%', right: '15%' }]}>
          <FloatingIcon icon={GraduationCap} delay={2500} color={colors.secondary + '60'} size={28} />
        </View>
        <View style={[styles.floatingIcon, { top: '45%', left: '5%' }]}>
          <FloatingIcon icon={Calendar} delay={3000} color={colors.accent + '60'} size={24} />
        </View>
        <View style={[styles.floatingIcon, { top: '60%', right: '10%' }]}>
          <FloatingIcon icon={BarChart3} delay={3500} color={colors.success + '60'} size={30} />
        </View>
      </View>

      {/* Pulsing Dots */}
      <View style={styles.pulsingDots}>
        <View style={[styles.dotPosition, { top: '20%', left: '80%' }]}>
          <PulsingDot delay={4000} color={colors.primary + '40'} />
        </View>
        <View style={[styles.dotPosition, { top: '70%', left: '20%' }]}>
          <PulsingDot delay={4500} color={colors.secondary + '40'} />
        </View>
        <View style={[styles.dotPosition, { top: '80%', right: '25%' }]}>
          <PulsingDot delay={5000} color={colors.accent + '40'} />
        </View>
      </View>

      {/* Particle Effects */}
      <View style={styles.particleContainer}>
        <Animated.View style={[styles.particle, particle1Style]}>
          <Sparkles size={16} color={colors.primary} />
        </Animated.View>
        <Animated.View style={[styles.particle, particle2Style]}>
          <Sparkles size={12} color={colors.secondary} />
        </Animated.View>
        <Animated.View style={[styles.particle, particle3Style]}>
          <Sparkles size={14} color={colors.accent} />
        </Animated.View>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Language Toggle */}
        <Animated.View style={[styles.languageToggleContainer, languageToggleAnimatedStyle]}>
          <TouchableOpacity
            style={[styles.languageToggle, { backgroundColor: colors.card + '90' }]}
            onPress={handleLanguageToggle}
            activeOpacity={0.8}
          >
            <BlurView intensity={20} style={styles.languageToggleBlur}>
              <View style={styles.languageToggleContent}>
                <Globe size={18} color={colors.primary} />
                <Text style={[styles.languageToggleText, { color: colors.text }]}>
                  {language === 'en' ? 'العربية' : 'English'}
                </Text>
              </View>
            </BlurView>
          </TouchableOpacity>
        </Animated.View>

        {/* Logo with Glow Effect */}
        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <BlurView intensity={20} style={styles.logoBlur}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.logoGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.logoText}>CP</Text>
            </LinearGradient>
          </BlurView>
          <View style={[styles.logoGlow, { backgroundColor: colors.primary + '30' }]} />
        </Animated.View>

        {/* Title */}
        <Animated.Text style={[styles.title, { color: colors.text }, titleAnimatedStyle]}>
          {t('onboardingTitle')}
        </Animated.Text>

        {/* Subtitle */}
        <Animated.Text style={[styles.subtitle, { color: colors.primary }, subtitleAnimatedStyle]}>
          {t('onboardingSubtitle')}
        </Animated.Text>

        {/* Description */}
        <Animated.Text style={[styles.description, { color: colors.textSecondary }, descriptionAnimatedStyle]}>
          {t('onboardingDescription')}
        </Animated.Text>

        {/* Features Grid */}
        <Animated.View style={[styles.featuresContainer, featuresAnimatedStyle]}>
          {features.map((feature, index) => (
            <Animated.View
              key={index}
              style={[
                styles.featureItem,
                {
                  backgroundColor: colors.card,
                  shadowColor: colors.shadow,
                }
              ]}
            >
              <LinearGradient
                colors={[feature.color + '20', feature.color + '10']}
                style={styles.featureGradient}
              >
                <View style={[styles.featureIcon, { backgroundColor: feature.color + '20' }]}>
                  <feature.icon size={24} color={feature.color} />
                </View>
                <Text style={[styles.featureText, { color: colors.text }]}>
                  {feature.text}
                </Text>
              </LinearGradient>
            </Animated.View>
          ))}
        </Animated.View>

        {/* Get Started Button */}
        <Animated.View style={[styles.buttonContainer, buttonAnimatedStyle]}>
          <TouchableOpacity
            style={[styles.getStartedButton, { shadowColor: colors.primary }]}
            onPress={handleGetStarted}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>{t('getStarted')}</Text>
              <ArrowRight size={20} color="#FFFFFF" style={styles.buttonIcon} />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>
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
  },
  floatingIcon: {
    position: 'absolute',
  },
  pulsingDots: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dotPosition: {
    position: 'absolute',
  },
  pulsingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  particleContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
  },
  particle: {
    position: 'absolute',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    zIndex: 10,
  },
  languageToggleContainer: {
    position: 'absolute',
    top: 60,
    right: Spacing.lg,
    zIndex: 20,
  },
  languageToggle: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  languageToggleBlur: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  languageToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  languageToggleText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginLeft: Spacing.xs,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: Spacing.xxl,
  },
  logoBlur: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },
  logoGlow: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    borderRadius: BorderRadius.full,
    zIndex: -1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: Spacing.md,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  description: {
    fontSize: FontSize.md,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xxl,
    maxWidth: 320,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xxl,
    maxWidth: 300,
  },
  featureItem: {
    width: (width - Spacing.xl * 2 - Spacing.md) / 2 - Spacing.md,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  featureGradient: {
    padding: Spacing.md,
    alignItems: 'center',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  featureText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 280,
  },
  getStartedButton: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    marginRight: Spacing.sm,
  },
  buttonIcon: {
    marginLeft: Spacing.sm,
  },
});