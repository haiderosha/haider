import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withDelay } from 'react-native-reanimated';
import { useTheme, Theme } from '@/contexts/ThemeContext';
import { useLanguage, Language } from '@/contexts/LanguageContext';
import { Card } from '@/components/Card';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { Settings, Moon, Sun, Globe, ChevronRight } from 'lucide-react-native';

export default function SettingsScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();

  // Animations
  const headerOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(0);

  React.useEffect(() => {
    headerOpacity.value = withDelay(200, withSpring(1));
    contentOpacity.value = withDelay(400, withSpring(1));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
  };

  const settingSections = [
    {
      title: 'Appearance',
      items: [
        {
          title: t('theme'),
          subtitle: theme === 'light' ? t('lightMode') : t('darkMode'),
          icon: theme === 'light' ? Sun : Moon,
          type: 'switch' as const,
          value: theme === 'dark',
          onToggle: toggleTheme,
        },
      ],
    },
    {
      title: 'Language & Region',
      items: [
        {
          title: t('language'),
          subtitle: language === 'en' ? 'English' : 'العربية',
          icon: Globe,
          type: 'selector' as const,
          onPress: () => handleLanguageChange(language === 'en' ? 'ar' : 'en'),
        },
      ],
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View style={[styles.header, headerAnimatedStyle]}>
        <View style={styles.headerContent}>
          <View style={[styles.headerIcon, { backgroundColor: colors.success }]}>
            <Settings size={24} color="#FFFFFF" />
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {t('settings')}
          </Text>
        </View>
      </Animated.View>

      {/* Settings Content */}
      <Animated.View style={[styles.content, contentAnimatedStyle]}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {settingSections.map((section, sectionIndex) => (
            <View key={sectionIndex} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                {section.title}
              </Text>
              
              <Card style={styles.sectionCard}>
                {section.items.map((item, itemIndex) => (
                  <View key={itemIndex}>
                    <TouchableOpacity
                      style={styles.settingItem}
                      onPress={item.type === 'selector' ? item.onPress : undefined}
                      disabled={item.type === 'switch'}
                      activeOpacity={item.type === 'selector' ? 0.7 : 1}
                    >
                      <View style={styles.settingLeft}>
                        <View style={[
                          styles.settingIcon,
                          { backgroundColor: colors.primary + '20' }
                        ]}>
                          <item.icon size={20} color={colors.primary} />
                        </View>
                        <View style={styles.settingText}>
                          <Text style={[styles.settingTitle, { color: colors.text }]}>
                            {item.title}
                          </Text>
                          <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>
                            {item.subtitle}
                          </Text>
                        </View>
                      </View>
                      
                      <View style={styles.settingRight}>
                        {item.type === 'switch' ? (
                          <Switch
                            value={item.value}
                            onValueChange={item.onToggle}
                            trackColor={{
                              false: colors.border,
                              true: colors.primary + '40',
                            }}
                            thumbColor={item.value ? colors.primary : colors.textLight}
                          />
                        ) : (
                          <ChevronRight size={20} color={colors.textLight} />
                        )}
                      </View>
                    </TouchableOpacity>
                    
                    {itemIndex < section.items.length - 1 && (
                      <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    )}
                  </View>
                ))}
              </Card>
            </View>
          ))}

          {/* App Info */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              About
            </Text>
            
            <Card style={styles.sectionCard}>
              <View style={styles.appInfo}>
                <View style={[styles.appIcon, { backgroundColor: colors.primary }]}>
                  <Text style={styles.appIconText}>CP</Text>
                </View>
                <View>
                  <Text style={[styles.appName, { color: colors.text }]}>
                    ClassPilot
                  </Text>
                  <Text style={[styles.appVersion, { color: colors.textSecondary }]}>
                    Version 1.0.0
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.appDescription, { color: colors.textSecondary }]}>
                Your complete classroom management solution for modern teachers. 
                Manage students, track attendance, record grades, and stay organized.
              </Text>
            </Card>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  sectionCard: {
    padding: 0,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  settingSubtitle: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  settingRight: {
    marginLeft: Spacing.md,
  },
  divider: {
    height: 1,
    marginLeft: 68,
  },
  appInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  appIcon: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  appIconText: {
    color: '#FFFFFF',
    fontSize: FontSize.xl,
    fontWeight: 'bold',
  },
  appName: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  appVersion: {
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  appDescription: {
    fontSize: FontSize.sm,
    lineHeight: 20,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
});