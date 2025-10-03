import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { FontSize, Spacing, BorderRadius } from '@/constants/Colors';
import { Users, GraduationCap, Calendar, TrendingUp, Award, Clock, Star, BookOpen, Target, ArrowRight, Bell, Search, Plus, ChartBar as BarChart3, CircleCheck as CheckCircle, UserCheck, Sparkles, Zap, Heart, Shield } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

const StatCard = ({ icon: Icon, title, value, color, subtitle, gradient }: any) => {
  return (
    <View style={styles.statCard}>
      <LinearGradient
        colors={gradient}
        style={styles.statCardGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.statCardContent}>
          <View style={[styles.statIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Icon size={24} color="#FFFFFF" />
          </View>
          <View style={styles.statInfo}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
            {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

const QuickActionCard = ({ icon: Icon, title, subtitle, gradient, onPress }: any) => {
  return (
    <TouchableOpacity style={styles.quickActionCard} onPress={onPress} activeOpacity={0.8}>
      <LinearGradient
        colors={gradient}
        style={styles.quickActionGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.quickActionContent}>
          <View style={styles.quickActionIcon}>
            <Icon size={28} color="#FFFFFF" />
          </View>
          <View style={styles.quickActionText}>
            <Text style={styles.quickActionTitle}>{title}</Text>
            <Text style={styles.quickActionSubtitle}>{subtitle}</Text>
          </View>
          <View style={styles.quickActionArrow}>
            <ArrowRight size={18} color="rgba(255,255,255,0.8)" />
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const FeatureCard = ({ icon: Icon, title, description, color }: any) => {
  return (
    <View style={styles.featureCard}>
      <BlurView intensity={20} style={styles.featureCardBlur}>
        <View style={styles.featureCardContent}>
          <View style={[styles.featureIcon, { backgroundColor: color + '20' }]}>
            <Icon size={28} color={color} />
          </View>
          <Text style={styles.featureTitle}>{title}</Text>
          <Text style={styles.featureDescription}>{description}</Text>
        </View>
      </BlurView>
    </View>
  );
};

const ActivityCard = ({ icon: Icon, title, time, status, color }: any) => {
  return (
    <View style={styles.activityCard}>
      <View style={[styles.activityIcon, { backgroundColor: color + '15' }]}>
        <Icon size={20} color={color} />
      </View>
      <View style={styles.activityContent}>
        <Text style={styles.activityTitle}>{title}</Text>
        <Text style={styles.activityTime}>{time}</Text>
      </View>
      <View style={[styles.activityStatus, { backgroundColor: color }]}>
        <CheckCircle size={16} color="#FFFFFF" />
      </View>
    </View>
  );
};

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { teacher } = useAuth();
  const { students, grades, attendance } = useData();

  // حساب الإحصائيات
  const totalStudents = students.length;
  const todayAttendance = attendance.filter(record => 
    record.date === new Date().toISOString().split('T')[0]
  );
  const presentToday = todayAttendance.filter(record => record.status === 'present').length;
  const attendanceRate = totalStudents > 0 ? Math.round((presentToday / totalStudents) * 100) : 0;
  
  const averageGrade = grades.length > 0 && grades.some(g => g.grade > 0 && g.maxGrade > 0)
    ? Math.round(grades
        .filter(g => g.grade > 0 && g.maxGrade > 0)
        .reduce((sum, grade) => sum + (Number(grade.grade) / Number(grade.maxGrade) * 100), 0) / grades.filter(g => g.grade > 0 && g.maxGrade > 0).length)
    : 0;

  const quickActions = [
    { 
      icon: Users, 
      title: 'إدارة الطلاب', 
      subtitle: 'إضافة وتعديل بيانات الطلاب',
      gradient: ['#667eea', '#764ba2']
    },
    { 
      icon: GraduationCap, 
      title: 'الدرجات', 
      subtitle: 'تسجيل ومتابعة الدرجات',
      gradient: ['#f093fb', '#f5576c']
    },
    { 
      icon: Calendar, 
      title: 'الحضور', 
      subtitle: 'تسجيل حضور وغياب الطلاب',
      gradient: ['#4facfe', '#00f2fe']
    },
    { 
      icon: BarChart3, 
      title: 'التقارير', 
      subtitle: 'عرض الإحصائيات والتقارير',
      gradient: ['#43e97b', '#38f9d7']
    },
  ];

  const features = [
    { 
      icon: Target, 
      title: 'إدارة فعالة', 
      description: 'أدوات متطورة لإدارة الفصل الدراسي',
      color: '#10b981'
    },
    { 
      icon: Shield, 
      title: 'أمان عالي', 
      description: 'حماية بيانات الطلاب والمعلمين',
      color: '#3b82f6'
    },
    { 
      icon: Zap, 
      title: 'سرعة وأداء', 
      description: 'استجابة سريعة وأداء ممتاز',
      color: '#f59e0b'
    },
    { 
      icon: Heart, 
      title: 'سهولة الاستخدام', 
      description: 'واجهة بديهية ومريحة للمستخدم',
      color: '#ef4444'
    },
  ];

  const recentActivities = [
    { icon: Users, title: 'تم إضافة 5 طلاب جدد', time: 'منذ ساعتين', status: 'completed', color: '#10b981' },
    { icon: GraduationCap, title: 'تم رفع درجات الامتحان', time: 'منذ 4 ساعات', status: 'completed', color: '#3b82f6' },
    { icon: Calendar, title: 'تم تسجيل حضور اليوم', time: 'منذ 6 ساعات', status: 'completed', color: '#f59e0b' },
  ];

  return (
    <View style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Header */}
      <View style={styles.header}>
        <BlurView intensity={40} style={styles.headerBlur}>
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View style={styles.headerLeft}>
                <Text style={styles.greeting}>مرحباً بعودتك</Text>
                <Text style={styles.userName}>{teacher?.name || 'المعلم'}</Text>
              </View>
              <View style={styles.headerRight}>
                <TouchableOpacity style={styles.headerButton}>
                  <Bell size={22} color="rgba(255,255,255,0.8)" />
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>3</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.dateContainer}>
              <Clock size={16} color="rgba(255,255,255,0.7)" />
              <Text style={styles.dateText}>
                {new Date().toLocaleDateString('ar-SA', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
            </View>
          </View>
        </BlurView>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Statistics Cards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>نظرة عامة</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon={Users}
              title="إجمالي الطلاب"
              value={totalStudents.toString()}
              subtitle="طالب مسجل"
              gradient={['#667eea', '#764ba2']}
            />
            <StatCard
              icon={UserCheck}
              title="نسبة الحضور"
              value={`${attendanceRate}%`}
              subtitle="اليوم"
              gradient={['#10b981', '#059669']}
            />
            <StatCard
              icon={TrendingUp}
              title="متوسط الدرجات"
              value={`${averageGrade}%`}
              subtitle="هذا الشهر"
              gradient={['#f59e0b', '#d97706']}
            />
            <StatCard
              icon={Award}
              title="الإنجازات"
              value="12"
              subtitle="مكتمل"
              gradient={['#ef4444', '#dc2626']}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الوصول السريع</Text>
            <TouchableOpacity style={styles.sectionButton}>
              <Text style={styles.sectionButtonText}>عرض الكل</Text>
              <ArrowRight size={16} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <QuickActionCard
                key={index}
                icon={action.icon}
                title={action.title}
                subtitle={action.subtitle}
                gradient={action.gradient}
                onPress={() => console.log(`Pressed ${action.title}`)}
              />
            ))}
          </View>
        </View>

        {/* Recent Activities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>النشاطات الأخيرة</Text>
          <View style={styles.activitiesContainer}>
            <BlurView intensity={30} style={styles.activitiesBlur}>
              <View style={styles.activitiesContent}>
                {recentActivities.map((activity, index) => (
                  <ActivityCard
                    key={index}
                    icon={activity.icon}
                    title={activity.title}
                    time={activity.time}
                    status={activity.status}
                    color={activity.color}
                  />
                ))}
              </View>
            </BlurView>
          </View>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>لماذا ClassPilot؟</Text>
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                color={feature.color}
              />
            ))}
          </View>
        </View>

        {/* Welcome Card */}
        <View style={styles.section}>
          <View style={styles.welcomeCard}>
            <LinearGradient
              colors={['#4facfe', '#00f2fe']}
              style={styles.welcomeGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.welcomeContent}>
                <View style={styles.welcomeIcon}>
                  <Sparkles size={32} color="#FFFFFF" />
                </View>
                <Text style={styles.welcomeTitle}>ابدأ رحلتك التعليمية</Text>
                <Text style={styles.welcomeDescription}>
                  استكشف جميع الأدوات المتطورة لإدارة فصلك الدراسي بكفاءة عالية
                </Text>
                <TouchableOpacity style={styles.welcomeButton}>
                  <Text style={styles.welcomeButtonText}>استكشف المميزات</Text>
                  <ArrowRight size={20} color="#4facfe" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  headerBlur: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  headerContent: {
    padding: Spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  dateText: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    marginLeft: Spacing.sm,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.xxl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'right',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  sectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.lg,
  },
  sectionButtonText: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginRight: Spacing.sm,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  statCard: {
    width: (width - Spacing.lg * 2 - Spacing.md) / 2,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  statCardGradient: {
    padding: Spacing.lg,
  },
  statCardContent: {
    alignItems: 'center',
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  statInfo: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  quickActionsGrid: {
    gap: Spacing.md,
  },
  quickActionCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  quickActionGradient: {
    padding: Spacing.lg,
  },
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  quickActionText: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  quickActionArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activitiesContainer: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  activitiesBlur: {
    borderRadius: 20,
  },
  activitiesContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  activityStatus: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  featureCard: {
    width: (width - Spacing.lg * 2 - Spacing.md) / 2,
    borderRadius: 20,
    overflow: 'hidden',
  },
  featureCardBlur: {
    borderRadius: 20,
  },
  featureCardContent: {
    padding: Spacing.lg,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  featureTitle: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 20,
  },
  welcomeCard: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  welcomeGradient: {
    padding: Spacing.xxl,
  },
  welcomeContent: {
    alignItems: 'center',
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  welcomeDescription: {
    fontSize: FontSize.md,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xl,
    maxWidth: 280,
  },
  welcomeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeButtonText: {
    fontSize: FontSize.md,
    fontWeight: 'bold',
    color: '#4facfe',
    marginRight: Spacing.sm,
  },
});